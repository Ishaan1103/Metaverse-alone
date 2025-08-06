import { Router } from "express";
import client from "../db";
import bcrypt from "bcrypt";
import { signUpSchema, signInSchema } from "../types/index";
import "dotenv/config";
import jwt from "jsonwebtoken";
import { userRouter } from "./userRouter";
import { adminRouter } from "./adminRouter";
import { spaceRouter } from "./spaceRouter";
import { checkAdminMiddleware, checkUserMiddleware } from "../middleware";

export const router = Router();

const salt = parseInt(process.env.SALT as string);

const PASSWORD = process.env.PASSWORD as string;

router.post("/signup", async (req, res) => {
	const body = req.body;
	const parsed = signUpSchema.safeParse(body);
	if (!parsed.success) {
		res.status(411).json({ message: "Incorrect input" })
		return;
	}
	try {
		const hashed: string = await bcrypt.hash(parsed.data.password, salt);
		let result = await client.user.create({
			data: {
				username: parsed.data.username,
				password: hashed,
				role: parsed.data.type === "admin" ? "Admin" : "User",
			},
			select: {
				id: true
			}
		})
		res.status(200).json({ userId: result.id });
	}
	catch (e) {
		res.status(400).json({ error: "Error while signup" })
		return;
	}
})

router.post("/signin", async (req, res) => {
	const body = req.body;
	const parsed = signInSchema.safeParse(body);
	if (!parsed.success) {
		res.status(411).json({ message: "Incorrect inputs" })
		return;
	}
	try {
		const user = await client.user.findFirst({
			where: {
				username: parsed.data.username
			}
		})
		if (!user) {
			res.status(404).json({ message: "Username not found" });
			return;
		}
		const match = await bcrypt.compare(parsed.data.password, user.password);
		if (!match) {
			res.status(403).json({ message: "Incorrect password" });
			return;
		}
		const token = jwt.sign({
			userId: user.id,
			role: user.role
		}, PASSWORD, { expiresIn: "12h" });
		res.status(200).json({ token });
	}
	catch (e) {
		res.status(500).json({ message: "Internal server error" });
	}

})

router.get("/avatars", checkUserMiddleware, async (_req, res) => {
	let avatarData = await client.avatar.findMany({});
	res.status(200).json({
		avatars: avatarData.map(x => ({
			id: x.id,
			imageUrl: x.imageUrl,
			name: x.name
		}))
	})
})

router.get("/elements", checkUserMiddleware, async (req, res) => {
	try {
		const data = await client.element.findMany({})
		res.json({
			elements: data.map(e => ({
				id: e.id,
				imageUrl: e.imageUrl,
				width: e.width,
				height: e.height,
				static: e.static
			}))
		})
	}
	catch (e) {
		res.status(500).json({ message: "Errow while getting data" })
	}
})

router.use("/user", userRouter);
router.use("/space", spaceRouter)
router.use("/admin", adminRouter);


router.get("/delete", checkAdminMiddleware, async (_req, res) => {
	try {
		await client.spaceElements.deleteMany({});
		await client.mapElements.deleteMany({});
		await client.space.deleteMany({});
		await client.map.deleteMany({});
		await client.element.deleteMany({});
		await client.avatar.deleteMany({});
		await client.user.deleteMany({});
		res.status(200).json({ message: "successful clean db" })
	}
	catch (e) {
		res.status(500).json({ message: "server error" })
	}
})
