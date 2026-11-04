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

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data | Record<string, string>>
) {
  // HEAD is GET without a body, so it goes through the same sign-in check.
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ message: "Method not allowed" });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: "Sign in required" });
  }
  if (!isAdmin(session)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  try {
    // Create a reference to the user's collection
    const userCollectionRef = firestore.collection("users");

    // Get all documents in the collection
    const snapshot = await userCollectionRef.get();

    // Create an object to hold the user data
    const userData: Record<string, string> = {};

    // Concatenate all emails into a single string
    let emailsString = "";
    snapshot.forEach((doc) => {
      const data = doc.data() as SubmissionData;
      emailsString += data.email + " ";
    });

    // Assign the emails string to the key "whatever" in the userData object
    userData["Test_Emails"] = emailsString.trim(); // Remove trailing space

    return res.status(200).json(userData); // return the userData object
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to get data" });
  }
}
