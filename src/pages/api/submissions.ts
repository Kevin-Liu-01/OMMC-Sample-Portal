import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";

import { isAdmin } from "~/server/admins";
import { authOptions } from "~/server/auth";
import { firestore } from "~/server/db";

type Data =
  | {
      data: unknown;
    }
  | {
      message: string;
    };

type SubmissionData = {
  teamMember: string;
  teamName: string;
  started: string;
  q1: string;
  q2: string;
  q3: string;
  username: string;
  email: string;
  image: string;
};

type UserData = {
  [key: string]: SubmissionData[];
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data | UserData>
) {
  // HEAD is GET without a body, so it goes through the same sign-in check.
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ message: "Method not allowed" });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user.email) {
    return res.status(401).json({ message: "Sign in required" });
  }

  try {
    const collection = firestore.collection("data");

    // Admins read every team. Everyone else reads only their own submission.
    const snapshot = isAdmin(session)
      ? await collection.get()
      : await collection.where("email", "==", session.user.email).get();

    // Create an object to hold the user data
    const userData: UserData = {};

    // Loop through each document and add its data to the userData object
    snapshot.forEach((doc) => {
      const user = doc.id;
      const data = doc.data() as SubmissionData;
      if (!userData[user]) {
        userData[user] = [];
      }
      userData[user]?.push(data);
    });

    return res.status(200).json(userData); // return the userData object
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to get data" });
  }
}
