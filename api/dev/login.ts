import { handleDevLogin, type ApiRequest, type ApiResponse } from '../_lib/backend.ts';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  await handleDevLogin(req, res);
}
