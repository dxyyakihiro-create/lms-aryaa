import { listHandlers } from "../../../lib/crud";
import { Kelas } from "../../../models";

const h = listHandlers(Kelas);
export const GET = h.GET;
export const POST = h.POST;
