/**
 * Inserts many demo employees into MongoDB (same DB the GraphQL API uses).
 *
 * Local:
 *   MONGODB_URI=mongodb://127.0.0.1:27017/comp3133_a2 node src/seed-demo-employees.mjs
 *   npm run seed -- --count=100
 *
 * Docker (path lives under /app/src — always present after COPY src):
 *   docker compose exec backend node src/seed-demo-employees.mjs --count=100
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Employee } from './models/Employee.js';
import { User } from './models/User.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/comp3133_a2';

const FIRST = [
  'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Quinn', 'Avery', 'Cameron', 'Skyler',
  'Jamie', 'Dakota', 'Reese', 'Rowan', 'Sage', 'Eden', 'River', 'Phoenix', 'Marie', 'Lucas',
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'James',
  'Mia', 'Benjamin', 'Charlotte', 'Henry', 'Amelia', 'Sebastian', 'Harper', 'Jack', 'Evelyn', 'Owen'
];

const LAST = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores'
];

const DEPARTMENTS = [
  'Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'Human Resources', 'Finance', 'Operations',
  'Customer Success', 'Legal', 'IT Support', 'Research & Development', 'Quality Assurance', 'Data Science'
];

const DESIGNATIONS = [
  'Software Engineer', 'Senior Software Engineer', 'Engineering Manager', 'Product Manager', 'UX Designer',
  'Marketing Specialist', 'Sales Representative', 'HR Generalist', 'Financial Analyst', 'Operations Lead',
  'Customer Success Manager', 'Legal Counsel', 'IT Administrator', 'Research Scientist', 'QA Engineer',
  'Data Analyst', 'DevOps Engineer', 'Technical Writer', 'Scrum Master', 'Business Analyst',
  'Intern', 'Director', 'VP Operations', 'Chief of Staff', 'Account Executive'
];

const GENDERS = ['Male', 'Female', 'Other'];

function pick(arr, i) {
  return arr[i % arr.length];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function parseArgs() {
  const args = process.argv.slice(2);
  let count = 60;
  let clear = false;
  let withDemoUser = true;
  for (const a of args) {
    if (a === '--clear') clear = true;
    if (a === '--no-demo-user') withDemoUser = false;
    const m = a.match(/^--count=(\d+)$/);
    if (m) count = Math.min(500, Math.max(1, parseInt(m[1], 10)));
  }
  return { count, clear, withDemoUser };
}

function buildEmployees(count) {
  const usedEmails = new Set();
  const docs = [];
  const baseTime = Date.now();

  for (let i = 0; i < count; i++) {
    const fn = pick(FIRST, i * 7 + (i % 3));
    const ln = pick(LAST, i * 11 + (i % 5));
    let email = `${fn.toLowerCase()}.${ln.toLowerCase()}${i > 0 ? i : ''}@demo-company.example.com`;
    if (usedEmails.has(email)) {
      email = `employee.${i}.${baseTime}@demo-company.example.com`;
    }
    usedEmails.add(email);

    const department = pick(DEPARTMENTS, i + (i >> 2));
    const designation = pick(DESIGNATIONS, i * 3 + department.length);
    const gender = pick(GENDERS, i);
    const salary = randomInt(48000, 165000);
    const daysAgo = randomInt(30, 365 * 5);
    const date_of_joining = new Date();
    date_of_joining.setDate(date_of_joining.getDate() - daysAgo);

    const photo = `https://picsum.photos/seed/emp-${i}/200/200`;

    docs.push({
      first_name: fn,
      last_name: ln,
      email,
      gender,
      designation,
      salary,
      department,
      employee_photo: photo,
      date_of_joining
    });
  }

  return docs;
}

async function ensureDemoLoginUser() {
  const username = 'demo';
  const email = 'demo@demo-company.example.com';
  const password = 'demo123';
  const existing = await User.findOne({ username });
  if (existing) {
    console.log('Demo user already exists (username: demo, password: demo123).');
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ username, email, passwordHash });
  console.log('Created demo login: username=demo, password=demo123');
}

async function main() {
  const { count, clear, withDemoUser } = parseArgs();

  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  if (clear) {
    const del = await Employee.deleteMany({});
    console.log(`Cleared ${del.deletedCount} existing employees.`);
  }

  if (withDemoUser) {
    await ensureDemoLoginUser();
  }

  const docs = buildEmployees(count);
  const inserted = await Employee.insertMany(docs);

  console.log(
    `Inserted ${inserted.length} demo employees (departments & roles vary — try search in the UI).`
  );
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
  mongoose.disconnect().catch(() => {});
});
