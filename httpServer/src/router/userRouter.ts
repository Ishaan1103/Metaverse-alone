import { Router } from "express";
import { checkUserMiddleware } from "../middleware";
import { metadata } from "../types/index";
import client from "../db";

export const userRouter = Router();

userRouter.post("/metadata", checkUserMiddleware, async (req, res) => {
	const body = req.body;
	const parsed = metadata.safeParse(body);
	if (!parsed.success) {
		res.status(400).json({ message: "Invalid inputs" })
		return;
	}
	try {
		let data = await client.avatar.findFirst({
			where: {
				id: parsed.data.avatarId
			}
		})
		if (!data) {
			res.status(400).json({ message: "Please give valid id for the avatar" })
			return;
		}
		await client.user.update({
			where: { id: req.userId },
			data: { avatarId: parsed.data.avatarId }
		})
		res.status(200).json({ message: "Successfully updated" })
	}
	catch (e) {
		res.status(400).json({ message: "Error While processing metadata" })
	}
})
userRouter.get("/metadata/bulk", checkUserMiddleware, async (req, res) => {
	const userIdsString = (req.query.ids || "[]") as string;
	const userIds = (userIdsString).slice(1, userIdsString.length - 2).split(",");
	try {
		const metadata = await client.user.findMany({
			where: {
				id: { in: userIds }
			},
			select: {
				id: true,
				avatar: true
			}
		})
		res.json({
			avatars: metadata.map(m => ({
				userId: m.id,
				imageurl: m.avatar?.imageUrl
			}))
		})
	}
	catch (e) {
		res.status(500).json({ message: "Server error" })
	}
})
