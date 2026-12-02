import { stdin, stdout } from 'node:process';
import { passwordHash } from '../src/server.mjs';

if (!stdin.isTTY) { console.error('Run this helper in an interactive terminal so the password can be masked.'); process.exit(1); }
stdin.setRawMode(true);
stdin.resume();
stdout.write('Owner password (hidden): ');
const password = await new Promise((resolve) => {
  let value = '';
  stdin.on('data', (chunk) => {
    for (const char of chunk.toString()) {
      if (char === '\u0003') { stdin.setRawMode(false); process.exit(130); }
      if (char === '\r' || char === '\n') { stdin.setRawMode(false); stdout.write('\n'); resolve(value); return; }
      if (char === '\u007f' || char === '\b') { value = value.slice(0, -1); continue; }
      if (char >= ' ' && char !== '\u007f') value += char;
    }
  });
});
stdin.pause();
if (password.length < 12) { console.error('Use at least 12 characters.'); process.exit(1); }
console.log(await passwordHash(password));
