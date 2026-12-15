import { handleDevSetup, type ApiRequest, type ApiResponse } from '../_lib/backend.ts';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  await handleDevSetup(req, res);
}
