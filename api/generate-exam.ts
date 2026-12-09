import { ApiRequest, ApiResponse, handleGenerateExamRequest } from './_examBackend';

export const config = {
  maxDuration: 60,
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  await handleGenerateExamRequest(req, res);
}
