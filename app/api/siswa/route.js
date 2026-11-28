import { listHandlers } from "../../../lib/crud";
import { Siswa } from "../../../models";

const h = listHandlers(Siswa);
export const GET = h.GET;
export const POST = h.POST;
