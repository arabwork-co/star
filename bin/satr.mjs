#!/usr/bin/env node
// Old name, kept so existing instructions keep working.
import { main } from '../src/cli.mjs';
process.exit(main(process.argv));
