import mongoose from 'mongoose';
import { Report, User } from '../models/index.js';
import { fail } from '../middleware/http.js';
import { categories, statuses, types } from '../../shared/options.js';

const fields = ['title', 'description', 'location', 'type', 'category', 'status'];
function payload(body = {}) {
  const data = {};
  for (const field of fields) {
    if (body?.[field] === undefined) continue;
    if (typeof body[field] !== 'string') fail(400, 'Check the ' + field + ' field.');
    data[field] = body[field];
  }
  return data;
}

function reportId(req) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) fail(400, 'Invalid report ID.');
  return req.params.id;
}

async function listReports(req, res, filters) {
  for (const [field, allowed] of Object.entries({ type: types, category: categories, status: statuses })) {
    const value = req.query[field];
    if (!value) continue;
    if (!allowed.includes(value)) fail(400, 'Invalid ' + field + ' filter.');
    filters[field] = value;
  }
  if (req.query.q !== undefined) {
    if (typeof req.query.q !== 'string' || req.query.q.length > 100) fail(400, 'Use a search term of up to 100 characters.');
    const pattern = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (pattern) filters.$or = ['title', 'location', 'description'].map(field => ({ [field]: new RegExp(pattern, 'i') }));
  }
  const page = Number(req.query.page ?? 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000) fail(400, 'Invalid page.');
  const limit = Number(req.query.limit ?? 12);
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 12) fail(400, 'Invalid page size.');
  const reports = await Report.find(filters).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit + 1).select('-__v').lean();
  res.json({ reports: reports.slice(0, limit), hasMore: reports.length > limit });
}

export const list = (req, res) => listReports(req, res, {});
export const mine = (req, res) => listReports(req, res, { owner: req.user.id });

export async function read(req, res) {
  const report = await Report.findById(reportId(req)).populate('owner', 'name');
  if (!report) fail(404, 'Report not found.');
  res.json(report);
}

export async function create(req, res) {
  let report;
  await mongoose.connection.transaction(async (session) => {
    // Write the account record so concurrent account deletion conflicts with creation.
    const result = await User.updateOne({ _id: req.user.id }, { $inc: { __v: 1 } }).session(session);
    if (!result.matchedCount) fail(401, 'This account is unavailable.');
    [report] = await Report.create([{ ...payload(req.body), owner: req.user.id }], { session });
  });
  res.location('/api/reports/' + report.id).status(201).json(report);
}

async function checkOwnership(id) {
  if (await Report.exists({ _id: id })) fail(403, 'Only the reporter can change this report.');
  fail(404, 'Report not found.');
}

export async function update(req, res) {
  const id = reportId(req);
  const changes = payload(req.body);
  if (!Object.keys(changes).length) fail(400, 'Supply at least one report field.');
  const report = await Report.findOneAndUpdate({ _id: id, owner: req.user.id }, changes, {
    new: true, runValidators: true
  });
  if (!report) await checkOwnership(id);
  res.json(report);
}

export async function remove(req, res) {
  const id = reportId(req);
  if (!await Report.findOneAndDelete({ _id: id, owner: req.user.id })) await checkOwnership(id);
  res.sendStatus(204);
}
