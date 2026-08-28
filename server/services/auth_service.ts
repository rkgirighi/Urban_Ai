import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, UserRole } from '../../src/types';

export interface UserRecord extends User {
  password_hash: string;
}

const JWT_SECRET = process.env.JWT_SECRET || 'urbanpulse_ai_civic_secret_key_2026';

class AuthService {
  private users: UserRecord[] = [];

  constructor() {
    this.seedInitialUsers();
  }

  private seedInitialUsers() {
    const salt = bcrypt.genSaltSync(10);

    const defaultUsers: Array<Omit<UserRecord, 'password_hash'> & { password: string }> = [
      {
        id: 'USR-CIT-001',
        name: 'Karthik Subramanian',
        email: 'citizen@urbanpulse.tn.gov',
        role: 'CITIZEN',
        phone: '+91 98401 23456',
        created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
        password: 'citizen123',
      },
      {
        id: 'USR-CIT-002',
        name: 'Priya Ananth',
        email: 'priya@urbanpulse.tn.gov',
        role: 'CITIZEN',
        phone: '+91 94432 88710',
        created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
        password: 'citizen123',
      },
      {
        id: 'USR-OFF-001',
        name: 'Er. R. Sundaram',
        email: 'officer.roads@urbanpulse.tn.gov',
        role: 'OFFICER',
        department_id: 'DEPT-ROAD-CHN',
        department_name: 'Road Maintenance',
        phone: '+91 94440 11223',
        created_at: new Date(Date.now() - 86400000 * 60).toISOString(),
        password: 'officer123',
      },
      {
        id: 'USR-OFF-002',
        name: 'S. Murugesan',
        email: 'officer.sanitation@urbanpulse.tn.gov',
        role: 'OFFICER',
        department_id: 'DEPT-SAN-CBE',
        department_name: 'Sanitation & Solid Waste',
        phone: '+91 94433 22334',
        created_at: new Date(Date.now() - 86400000 * 60).toISOString(),
        password: 'officer123',
      },
      {
        id: 'USR-OFF-003',
        name: 'Er. K. Alagarsamy',
        email: 'officer.water@urbanpulse.tn.gov',
        role: 'OFFICER',
        department_id: 'DEPT-WATER-MDU',
        department_name: 'Water Supply & Drainage',
        phone: '+91 94455 33445',
        created_at: new Date(Date.now() - 86400000 * 60).toISOString(),
        password: 'officer123',
      },
      {
        id: 'USR-ADM-001',
        name: 'J. Daniel',
        email: 'admin@urbanpulse.tn.gov',
        role: 'ADMIN',
        department_name: 'Municipal Administration & Water Supply Dept',
        phone: '+91 98410 99887',
        created_at: new Date(Date.now() - 86400000 * 90).toISOString(),
        password: 'admin123',
      },
    ];

    this.users = defaultUsers.map((u) => {
      const { password, ...rest } = u;
      return {
        ...rest,
        password_hash: bcrypt.hashSync(password, salt),
      };
    });
  }

  public generateToken(user: User): string {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        department_id: user.department_id,
        department_name: user.department_name,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  public verifyToken(token: string): User | null {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (!decoded || !decoded.id) return null;
      return {
        id: decoded.id,
        name: decoded.name,
        email: decoded.email,
        role: decoded.role,
        department_id: decoded.department_id,
        department_name: decoded.department_name,
        created_at: decoded.created_at || new Date().toISOString(),
      };
    } catch (err) {
      return null;
    }
  }

  public async register(
    payloadOrName:
      | string
      | {
          name: string;
          email: string;
          password: string;
          role?: UserRole;
          phone?: string;
          department_id?: string;
          department_name?: string;
          district?: string;
        },
    emailArg?: string,
    passwordArg?: string,
    roleArg: UserRole = 'CITIZEN',
    phoneArg?: string,
    department_idArg?: string,
    department_nameArg?: string
  ): Promise<{ user: User; token: string }> {
    let name: string;
    let email: string;
    let password: string;
    let role: UserRole = 'CITIZEN';
    let phone: string | undefined;
    let department_id: string | undefined;
    let department_name: string | undefined;

    if (typeof payloadOrName === 'object') {
      name = payloadOrName.name;
      email = payloadOrName.email;
      password = payloadOrName.password;
      role = payloadOrName.role || 'CITIZEN';
      phone = payloadOrName.phone;
      department_id = payloadOrName.department_id;
      department_name = payloadOrName.department_name;
    } else {
      name = payloadOrName;
      email = emailArg || '';
      password = passwordArg || '';
      role = roleArg || 'CITIZEN';
      phone = phoneArg;
      department_id = department_idArg;
      department_name = department_nameArg;
    }

    const existing = this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const salt = bcrypt.genSaltSync(10);
    const password_hash = bcrypt.hashSync(password, salt);

    const newUser: UserRecord = {
      id: `USR-${role.substring(0, 3)}-${String(this.users.length + 1).padStart(3, '0')}`,
      name,
      email: email.toLowerCase(),
      role,
      phone,
      department_id,
      department_name,
      created_at: new Date().toISOString(),
      password_hash,
    };

    this.users.push(newUser);

    const safeUser: User = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      department_id: newUser.department_id,
      department_name: newUser.department_name,
      created_at: newUser.created_at,
    };

    const token = this.generateToken(safeUser);
    return { user: safeUser, token };
  }

  public async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const userRecord = this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!userRecord) {
      throw new Error('Invalid email or password.');
    }

    const match = bcrypt.compareSync(password, userRecord.password_hash);
    if (!match) {
      throw new Error('Invalid email or password.');
    }

    const safeUser: User = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role,
      phone: userRecord.phone,
      department_id: userRecord.department_id,
      department_name: userRecord.department_name,
      created_at: userRecord.created_at,
    };

    const token = this.generateToken(safeUser);
    return { user: safeUser, token };
  }

  public getUserById(id: string): User | null {
    const u = this.users.find((user) => user.id === id);
    if (!u) return null;
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      department_id: u.department_id,
      department_name: u.department_name,
      created_at: u.created_at,
    };
  }

  public getById(id: string): User | null {
    return this.getUserById(id);
  }

  public getAllUsers(): User[] {
    return this.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      phone: u.phone,
      department_id: u.department_id,
      department_name: u.department_name,
      created_at: u.created_at,
    }));
  }

  public getDemoUsers(): User[] {
    return this.getAllUsers();
  }
}

export const authService = new AuthService();
