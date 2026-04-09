export const typeDefs = `#graphql
  type User {
    _id: ID!
    username: String!
    email: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Employee {
    _id: ID!
    first_name: String!
    last_name: String!
    email: String!
    gender: String!
    designation: String!
    salary: Float!
    department: String!
    employee_photo: String!
    date_of_joining: String!
  }

  type Query {
    getAllEmployees: [Employee!]!
    searchEmployeeById(id: ID!): Employee
    searchEmployeeByDepartmentOrPosition(department: String, designation: String): [Employee!]!
  }

  type Mutation {
    signup(username: String!, email: String!, password: String!): User!
    login(username: String!, password: String!): AuthPayload!
    addEmployee(
      first_name: String!
      last_name: String!
      email: String!
      gender: String!
      designation: String!
      salary: Float!
      department: String!
      employee_photo: String!
      date_of_joining: String!
    ): Employee!
    updateEmployee(
      id: ID!
      first_name: String!
      last_name: String!
      email: String!
      gender: String!
      designation: String!
      salary: Float!
      department: String!
      employee_photo: String!
      date_of_joining: String!
    ): Employee!
    deleteEmployee(id: ID!): Boolean!
  }
`;

function toEmployee(emp) {
  if (!emp) return null;
  // Non-lean docs: toObject(). Lean/plain docs: already POJO with all BSON keys.
  const e =
    typeof emp.toObject === 'function'
      ? emp.toObject({ flattenMaps: true })
      : { ...emp };
  const rawJoin = e.date_of_joining ?? e.dateOfJoining;
  const dJoin = rawJoin instanceof Date ? rawJoin : new Date(rawJoin);
  const joinedIso = Number.isNaN(dJoin.getTime()) ? new Date().toISOString() : dJoin.toISOString();
  return {
    _id: e._id?.toString?.() ?? String(e._id),
    first_name: e.first_name ?? e.firstName ?? '',
    last_name: e.last_name ?? e.lastName ?? '',
    email: e.email ?? '',
    gender: e.gender ?? '',
    designation: e.designation ?? '',
    salary: typeof e.salary === 'number' ? e.salary : Number(e.salary),
    department: e.department ?? '',
    employee_photo: e.employee_photo ?? e.employeePhoto ?? '',
    date_of_joining: joinedIso
  };
}

function assertAuth(ctx) {
  if (!ctx.userId) {
    throw new Error('Not authenticated');
  }
}

export function createResolvers({ User, Employee, jwtSign, jwtSecret, bcrypt }) {
  return {
    Query: {
      async getAllEmployees(_, __, ctx) {
        assertAuth(ctx);
        const list = await Employee.find().sort({ createdAt: -1 }).lean();
        return list.map(toEmployee);
      },
      async searchEmployeeById(_, { id }, ctx) {
        assertAuth(ctx);
        const emp = await Employee.findById(id).lean();
        return toEmployee(emp);
      },
      async searchEmployeeByDepartmentOrPosition(_, { department, designation }, ctx) {
        assertAuth(ctx);
        const filter = {};
        const dept = department?.trim();
        const des = designation?.trim();
        if (dept) {
          filter.department = new RegExp(dept.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        }
        if (des) {
          filter.designation = new RegExp(des.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        }
        if (Object.keys(filter).length === 0) {
          const list = await Employee.find().sort({ createdAt: -1 }).lean();
          return list.map(toEmployee);
        }
        const list = await Employee.find(filter).sort({ createdAt: -1 }).lean();
        return list.map((row) => toEmployee(row));
      }
    },
    Mutation: {
      async signup(_, { username, email, password }) {
        const existing = await User.findOne({
          $or: [{ username }, { email: email.toLowerCase() }]
        });
        if (existing) {
          throw new Error('Username or email already registered');
        }
        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({ username, email, passwordHash });
        return {
          _id: user._id.toString(),
          username: user.username,
          email: user.email
        };
      },
      async login(_, { username, password }) {
        const user = await User.findOne({ username });
        if (!user) {
          throw new Error('Invalid credentials');
        }
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) {
          throw new Error('Invalid credentials');
        }
        const token = jwtSign({ sub: user._id.toString(), username: user.username }, jwtSecret, {
          expiresIn: '7d'
        });
        return {
          token,
          user: {
            _id: user._id.toString(),
            username: user.username,
            email: user.email
          }
        };
      },
      async addEmployee(_, args, ctx) {
        assertAuth(ctx);
        const emp = await Employee.create({
          ...args,
          date_of_joining: new Date(args.date_of_joining)
        });
        return toEmployee(emp.toObject({ flattenMaps: true }));
      },
      async updateEmployee(_, { id, ...rest }, ctx) {
        assertAuth(ctx);
        const emp = await Employee.findByIdAndUpdate(
          id,
          { ...rest, date_of_joining: new Date(rest.date_of_joining) },
          { new: true, lean: true }
        );
        if (!emp) throw new Error('Employee not found');
        return toEmployee(emp);
      },
      async deleteEmployee(_, { id }, ctx) {
        assertAuth(ctx);
        const res = await Employee.findByIdAndDelete(id);
        return !!res;
      }
    }
  };
}
