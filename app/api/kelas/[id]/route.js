import { itemHandlers } from "../../../../lib/crud";
import { Kelas } from "../../../../models";

const h = itemHandlers(Kelas);
export const PUT = h.PUT;
export const DELETE = h.DELETE;
