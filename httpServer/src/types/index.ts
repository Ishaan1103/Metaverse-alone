import { z } from "zod";

export const signUpSchema = z.object({
	username: z.string().min(5),
	password: z.string().min(5),
	type: z.enum(["admin", "user"]),
})

export const signInSchema = z.object({
	username: z.string().min(5),
	password: z.string().min(5),
})

export const metadata = z.object({
	avatarId: z.string()
})

export const adminAvatarSchema = z.object({
	imageUrl: z.string(),
	name: z.string()
})

export const createSpaceSchema = z.object({
	name: z.string(),
	dimensions: z.string(),
	mapId: z.string().optional()
})

export const AddElementSchema = z.object({
	elementId: z.string(),
	spaceId: z.string(),
	x: z.number(),
	y: z.number()
})

export const DeleteElementSchema = z.object({
	id: z.string(),
})
export const createElement = z.object({
	imageUrl: z.string(),
	width: z.number(),
	height: z.number(),
	static: z.boolean()
})
export const updateElement = z.object({
	imageUrl: z.string(),
})

const element = z.object({
	elementId: z.string(),
	x: z.number(),
	y: z.number()
})
export const createMapSchema = z.object({
	thumbnail: z.string(),
	dimensions: z.string(),
	name: z.string(),
	defaultElements: z.array(element)
})
declare global {
	namespace Express {
		export interface Request {
			role?: "Admin" | "User";
			userId: string;
		}
	}
}
