import { scryptSync, randomBytes } from 'node:crypto';
const pw = process.argv[2];
if (!pw) { console.error('Použitie: npm run hash -- "tvoje-heslo"'); process.exit(1); }
const salt = randomBytes(16).toString('hex');
console.log(`ADMIN_PASSWORD_HASH=${salt}:${scryptSync(pw, salt, 64).toString('hex')}`);
console.log(`SESSION_SECRET=${randomBytes(32).toString('hex')}`);
