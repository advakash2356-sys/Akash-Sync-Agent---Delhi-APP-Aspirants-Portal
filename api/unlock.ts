import { handleUnlock, makeStore } from './_unlock.js'
const handler = (req: Request) => handleUnlock(req, process.env, makeStore(process.env))
export const GET = handler
export const POST = handler
