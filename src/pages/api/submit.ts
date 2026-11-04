import { FieldValue } from "firebase-admin/firestore";
import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "~/server/auth";
import { firestore } from "~/server/db";

type Data =
  | {
      data: unknown;
    }
  | {
      message: string;
    };

// Saved form values arrive as strings from local storage, or null when unset.
const field = (max: number) => z.string().max(max).nullable().default(null);
const answer = field(1000);

const Members = z
  .array(
    z.object({
      name: z.string().max(200),
      age: z.string().max(20),
      grade: z.string().max(20),
      school: z.string().max(200),
    })
  )
  .max(10);

// The team arrives as the JSON list of members the test page saves.
const isTeam = (value: string | null) => {
  if (value === null) return true;
  try {
    return Members.safeParse(JSON.parse(value)).success;
  } catch {
    return false;
  }
};

// The body carries only the form. Name, email and image come from the session.
const Submission = z.object({
  teamMember: field(10000).refine(isTeam),
  teamName: field(1000),
  started: field(100),
  q1: answer,
  q2: answer,
  q3: answer,
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Data>
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method not allowed" });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user.id) {
    return res.status(401).json({ message: "Sign in required" });
  }

  const parsed = Submission.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid submission" });
  }

  const { teamMember, ...form } = parsed.data;

  try {
    // One document per account, so no one can write over another team's answers.
    const userDocRef = firestore.collection("data").doc(session.user.id);

    await userDocRef.set(
      {
        ...form,
        teamMembers: teamMember,
        username: session.user.name ?? "",
        email: session.user.email ?? "",
        image: session.user.image ?? "",
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return res.status(200).json({ message: "Data submitted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to submit data" });
  }
}
