import { api } from "@/lib/api";
import { origine, portail } from "@/lib/stripe";

export const POST = api((req, user) => portail(user.id, origine(req)));
