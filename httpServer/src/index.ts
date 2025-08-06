import express from "express";
import { router } from "./router/router";
import cors from "cors";
import "dotenv/config";

const app = express();

const PORT = process.env.PORT || 3002

app.use(express.json());

app.use(cors());

app.use("/api/v1/", router);

app.listen(PORT, () => {
	console.log(`Server is running at port: ${PORT}`);
})
