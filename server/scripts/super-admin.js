// The super admin account, from the command line (there is exactly one, at most).
//
//   npm run superadmin                                   show the current super admin
//   npm run superadmin -- --create --email a@b.edu --name "Full Name" [--code SUPER-ADMIN] [--mobile 9876543210]
//   npm run superadmin -- --promote <email | admin code>  make an existing admin the super admin
//   npm run superadmin -- --transfer <email | admin code> move the role from the current super admin
//
// --create and --promote refuse when a super admin already exists (use --transfer).
// A created account gets a temporary password, printed once, that must be changed
// at the first sign-in.
import { parseArgs } from 'node:util';
import { closePool, pool, withTransaction } from '../src/config/db.js';
import { hashPassword } from '../src/utils/password.js';
import { generateTempPassword } from '../src/utils/tokens.js';

const { values } = parseArgs({
  options: {
    create: { type: 'boolean' },
    promote: { type: 'string' },
    transfer: { type: 'string' },
    email: { type: 'string' },
    name: { type: 'string' },
    code: { type: 'string', default: 'SUPER-ADMIN' },
    mobile: { type: 'string' },
  },
});

const current = async (db = pool) =>
  (
    await db.query(
      `SELECT u.id, u.full_name, u.email, a.admin_code, u.is_active FROM admins a JOIN users u ON u.id = a.user_id
        WHERE a.is_super_admin AND u.deleted_at IS NULL`,
    )
  ).rows[0];

async function findAdmin(db, key) {
  const { rows } = await db.query(
    `SELECT u.id, u.full_name, u.email, u.is_active, a.admin_code FROM admins a JOIN users u ON u.id = a.user_id
      WHERE u.deleted_at IS NULL AND (lower(u.email) = lower($1) OR upper(a.admin_code) = upper($1))`,
    [key],
  );
  if (rows.length !== 1) throw new Error(rows.length ? `"${key}" matches more than one admin; use the admin code.` : `No admin account matches "${key}".`);
  if (!rows[0].is_active) throw new Error(`${rows[0].full_name} is inactive. Activate the account first.`);
  return rows[0];
}

const audit = (db, action, user, previous = null) =>
  db.query(
    `INSERT INTO admin_audit_logs (admin_id, admin_name, actor_role, action, entity_type, entity_id, entity_label, previous_value, new_value)
     VALUES ($1, 'System (CLI)', 'system', $2, 'user', $6, $3, $4, $5)`,
    [user.id, action, `${user.full_name} (Super Admin)`, previous ? JSON.stringify(previous) : null, JSON.stringify({ superAdminId: user.id }), String(user.id)],
  );

const show = (user) => console.log(`Super admin: ${user.full_name} <${user.email}> · code ${user.admin_code}${user.is_active ? '' : ' · INACTIVE'}`);

try {
  if (values.create) {
    if (!values.email || !values.name) throw new Error('--create needs --email and --name.');
    const password = generateTempPassword();
    const created = await withTransaction(async (db) => {
      const existing = await current(db);
      if (existing) throw new Error(`A super admin already exists (${existing.email}). Use --transfer to hand the role over.`);
      if ((await db.query('SELECT 1 FROM admins WHERE upper(admin_code) = upper($1)', [values.code])).rowCount) {
        throw new Error(`Admin code ${values.code} is taken. Pass another with --code.`);
      }
      if ((await db.query("SELECT 1 FROM users WHERE lower(email) = lower($1) AND role = 'admin' AND deleted_at IS NULL", [values.email])).rowCount) {
        throw new Error(`An admin with ${values.email} exists. Use --promote ${values.email} instead.`);
      }
      const { rows } = await db.query(
        `INSERT INTO users (role, full_name, email, mobile, password_hash, must_change_password, password_changed_at)
         VALUES ('admin', $1, $2, $3, $4, TRUE, now()) RETURNING id, full_name, email`,
        [values.name.trim(), values.email.trim().toLowerCase(), values.mobile ?? null, await hashPassword(password)],
      );
      await db.query("INSERT INTO admins (user_id, admin_code, designation, is_super_admin) VALUES ($1, $2, 'Super Admin', TRUE)", [rows[0].id, values.code.toUpperCase()]);
      await audit(db, 'superadmin.created', rows[0]);
      return rows[0];
    });
    console.log(`Created the super admin ${created.full_name} <${created.email}>.`);
    console.log(`Temporary password (shown once, must be changed at first sign-in): ${password}`);
  } else if (values.promote || values.transfer) {
    const key = values.promote ?? values.transfer;
    const user = await withTransaction(async (db) => {
      const existing = await current(db);
      if (values.promote && existing) throw new Error(`A super admin already exists (${existing.email}). Use --transfer ${key} instead.`);
      const target = await findAdmin(db, key);
      if (existing?.id === target.id) throw new Error(`${target.full_name} is already the super admin.`);
      if (existing) await db.query('UPDATE admins SET is_super_admin = FALSE WHERE user_id = $1', [existing.id]);
      await db.query('UPDATE admins SET is_super_admin = TRUE WHERE user_id = $1', [target.id]);
      await audit(db, existing ? 'superadmin.transferred' : 'superadmin.promoted', target, existing ? { superAdminId: existing.id } : null);
      return target;
    });
    console.log(`${user.full_name} <${user.email}> is now the super admin.`);
  } else {
    const user = await current();
    if (user) show(user);
    else console.log('There is no super admin yet. Create one with --create --email … --name …, or --promote an existing admin.');
  }
} catch (error) {
  console.error(`✖  ${error.message}`);
  process.exitCode = 1;
} finally {
  await closePool();
}
