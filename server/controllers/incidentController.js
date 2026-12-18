import Incident from '../models/Incident.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['open', 'investigating', 'resolved','closed'];

// Escape special characters so a search like "(" cannot break the regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Admin, the creator, or the assignee may edit
const canModify = (user, incident) =>
  user.role === 'admin' ||
  incident.createdBy.equals(user._id) ||
  (incident.assignee && incident.assignee.equals(user._id));

const populateFields = (query) =>
  query.populate('assignee', 'name email').populate('createdBy', 'name');

// GET /api/incidents?search=&severity=&status=&sort=&page=&limit=
export const getIncidents = asyncHandler(async (req, res) => {
  const { search, severity, status, sort = 'newest', page = 1, limit = 8 } = req.query;
  const filter = {};

  if (typeof search === 'string' && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i'); // i = ignore case
    filter.$or = [{ title: regex }, { service: regex }];
  }
  // Only accept known string values (blocks NoSQL injection like severity[$ne]=x)
  if (SEVERITIES.includes(severity)) filter.severity = severity;
  if (STATUSES.includes(status)) filter.status = status;

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    severity: { severityRank: -1, createdAt: -1 },
  };

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 8, 1), 50);

  const [incidents, total] = await Promise.all([
    populateFields(Incident.find(filter))
      .sort(sortMap[sort] || sortMap.newest)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Incident.countDocuments(filter),
  ]);

  res.json({
    success: true,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
    data: incidents,
  });
});

// GET /api/incidents/stats
export const getStats = asyncHandler(async (req, res) => {
  const [total, open, investigating, resolved, critical] = await Promise.all([
    Incident.countDocuments(),
    Incident.countDocuments({ status: 'open' }),
    Incident.countDocuments({ status: 'investigating' }),
    Incident.countDocuments({ status: 'resolved' }),
    Incident.countDocuments({ severity: 'critical', status: { $ne: 'resolved' } }),
  ]);
  res.json({ success: true, data: { total, open, investigating, resolved, critical } });
});

// GET /api/incidents/:id
export const getIncident = asyncHandler(async (req, res) => {
  const incident = await populateFields(Incident.findById(req.params.id));
  if (!incident) throw new AppError('Incident not found', 404);
  res.json({ success: true, data: incident });
});


export const createIncident = asyncHandler(async (req, res) => {
  const { title, description, service, severity, status, assignee } = req.body;

  const incident = await Incident.create({
    title, description, service, severity, status,
    assignee: assignee || null,
    createdBy: req.user._id,
  });
  await incident.populate([
    { path: 'assignee', select: 'name email' },
    { path: 'createdBy', select: 'name' },
  ]);
  res.status(201).json({ success: true, data: incident });
});


export const updateIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new AppError('Incident not found', 404);
  if (!canModify(req.user, incident)) {
    throw new AppError('You can only edit incidents you created or are assigned to', 403);
  }

  // Whitelist: only these fields can change (prevents tampering with createdBy)
  ['title', 'description', 'service', 'severity', 'status'].forEach((field) => {
    if (req.body[field] !== undefined) incident[field] = req.body[field];
  });
  if (req.body.assignee !== undefined) incident.assignee = req.body.assignee || null;

  await incident.save(); // save() triggers validation and severityRank update
  await incident.populate([
    { path: 'assignee', select: 'name email' },
    { path: 'createdBy', select: 'name' },
  ]);
  res.json({ success: true, data: incident });
});

// DELETE /api/incidents/:id  (admin only, enforced in the route)
export const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident) throw new AppError('Incident not found', 404);
  await incident.deleteOne();
  res.json({ success: true, message: 'Incident deleted' });
});

//analytics
const TZ = process.env.TIMEZONE || 'Asia/Kolkata';
const DAY = 24 * 60 * 60 * 1000;
const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: TZ });          // gives 2026-12-17
const labelFmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'short', day: 'numeric' }); // Dec 17


const buildInsight = ({ criticalActive, created, resolved, topService, days }) => {
  if (criticalActive > 0) {
    const many = criticalActive > 1;
    return `${criticalActive} critical incident${many ? 's are' : ' is'} still unresolved. Handle ${many ? 'these' : 'this'} first.`;
  }
  if (created === 0) return `No incidents reported in the last ${days} days. All quiet.`;
  if (topService && topService.count >= 2) {
    return `${topService.name} had the most incidents (${topService.count}) in the last ${days} days. Worth a closer look.`;
  }
  if (resolved < created) {
    return `${created - resolved} more incidents were reported than resolved in the last ${days} days.`;
  }
  return 'Resolution is keeping pace with new incidents. Nice work.';
};


export const getAnalytics = asyncHandler(async (req, res) => {
  const days = [7, 30, 90].includes(Number(req.query.range)) ? Number(req.query.range) : 7;
  const now = Date.now();
  const since = new Date(now - days * DAY);        // start of this period
  const prevSince = new Date(now - 2 * days * DAY); // start of the previous period (for comparison)

  // Reusable pipeline: count documents per calendar day for a date field
  const perDay = (field) => [
    { $match: { [field]: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: `$${field}`, timezone: TZ } },
        count: { $sum: 1 },
      },
    },
  ];
  const inPeriod = { createdAt: { $gte: since } };

  const [
    createdByDay, resolvedByDay, prevCreated, prevResolved,
    statusAgg, criticalActive, severityAgg, serviceAgg, mttrAgg,
  ] = await Promise.all([
    Incident.aggregate(perDay('createdAt')),
    Incident.aggregate(perDay('resolvedAt')),
    Incident.countDocuments({ createdAt: { $gte: prevSince, $lt: since } }),
    Incident.countDocuments({ resolvedAt: { $gte: prevSince, $lt: since } }),
    Incident.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Incident.countDocuments({ severity: 'critical', status: { $ne: 'resolved' } }),
    Incident.aggregate([{ $match: inPeriod }, { $group: { _id: '$severity', count: { $sum: 1 } } }]),
    Incident.aggregate([
      { $match: inPeriod },
      { $group: { _id: { $toLower: '$service' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Incident.aggregate([
      { $match: { resolvedAt: { $gte: since } } },
      { $group: { _id: null, avg: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } } } },
    ]),
  ]);

  const createdMap = Object.fromEntries(createdByDay.map((d) => [d._id, d.count]));
  const resolvedMap = Object.fromEntries(resolvedByDay.map((d) => [d._id, d.count]));
  const timeline = Array.from({ length: days }, (_, i) => {
    const date = new Date(now - (days - 1 - i) * DAY);
    const key = dayKey.format(date);
    return { date: key, label: labelFmt.format(date), created: createdMap[key] || 0, resolved: resolvedMap[key] || 0 };
  });

  const created = timeline.reduce((sum, d) => sum + d.created, 0);
  const resolved = timeline.reduce((sum, d) => sum + d.resolved, 0);

  const statusMap = Object.fromEntries(statusAgg.map((s) => [s._id, s.count]));
  const open = statusMap.open || 0;
  const investigating = statusMap.investigating || 0;
  const resolvedAll = statusMap.resolved || 0;

  const sevMap = Object.fromEntries(severityAgg.map((s) => [s._id, s.count]));
  const bySeverity = ['critical', 'high', 'medium', 'low'].map((name) => ({ name, value: sevMap[name] || 0 }));
  const byService = serviceAgg.map((s) => ({ name: s._id, count: s.count }));

  res.json({
    success: true,
    data: {
      range: days,
      totals: {
        all: open + investigating + resolvedAll,
        active: open + investigating,
        open, investigating, resolved: resolvedAll, criticalActive,
      },
      period: { created, resolved, prevCreated, prevResolved },
      timeline,
      bySeverity,
      byService,
      avgResolutionHours: mttrAgg[0] ? mttrAgg[0].avg / 3600000 : null, // ms -> hours
      insight: buildInsight({ criticalActive, created, resolved, topService: byService[0], days }),
    },
  });
});