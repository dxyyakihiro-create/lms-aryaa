import { itemHandlers } from "../../../../lib/crud";
import { Siswa } from "../../../../models";

const h = itemHandlers(Siswa);
export const PUT = h.PUT;
export const DELETE = h.DELETE;
