import { useState } from "react";
import { XIcon, UploadIcon } from "@heroicons/react/solid";

interface Props {
  showModal: boolean;
  setShowModal: (arg0: boolean) => void;
  teamName: string;
  showConfetti: (arg0: boolean) => void;
}

const Modal: React.FC<Props> = ({
  showModal,
  setShowModal,
  teamName,
  showConfetti,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  //Get all stored states from local storage
  const teamMember = localStorage.getItem("TEAM_MEMBER");
  const started = localStorage.getItem("STARTED");
  const q1 = localStorage.getItem("Q1");
  const q2 = localStorage.getItem("Q2");
  const q3 = localStorage.getItem("Q3");

  const close = () => {
    setError(null);
    setShowModal(false);
  };

  const submissionHandler = async () => {
    setSubmitting(true);
    setError(null);
    try {
      // The server takes name, email and image from the session.
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          teamMember: teamMember,
          teamName: teamName,
          started: started,
          q1: q1,
          q2: q2,
          q3: q3,
        }),
      });

      if (!res.ok) {
        setError(
          res.status === 401
            ? "You are signed out. Sign in again, then submit."
            : "Your answers were not saved. Please try again."
        );
        return;
      }

      setShowModal(false);
      showConfetti(true);
      setTimeout(() => {
        showConfetti(false);
      }, 2000);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  type Member = {
    name: string;
  };

  return (
    <>
      {showModal ? (
        <>
          <div className="fixed inset-0 z-50 mx-4 flex items-center justify-center overflow-y-auto overflow-x-hidden outline-none focus:outline-none md:mx-0">
            <div className="relative my-6 mx-auto w-auto max-w-3xl xl:max-w-4xl">
              {/*content*/}
              <div className="relative flex w-full flex-col rounded-2xl border-0 bg-white shadow-lg outline-none duration-150 focus:outline-none dark:bg-gray-700">
                {/*header*/}
                <div className="flex items-start justify-between rounded-t border-b border-solid border-slate-200 p-5 duration-150 dark:border-slate-800">
                  <h3 className="text-2xl font-semibold xl:text-3xl">
                    Ready to Submit?
                  </h3>
                  <button
                    className="float-right ml-auto border-0 bg-transparent p-1 text-3xl font-semibold leading-none outline-none focus:outline-none"
                    onClick={close}
                  >
                    <XIcon className="block h-6 w-6 bg-transparent text-2xl text-slate-900 outline-none focus:outline-none dark:text-slate-300" />
                  </button>
                </div>
                {/*body*/}
                <div className="relative flex-auto p-6 py-4">
                  <div className="my-3 text-lg leading-relaxed text-slate-500 duration-150 dark:text-slate-400">
                    <p> You will be able to submit another set of answers.</p>
                    <p className="mt-2 text-base">
                      Submitting for Team {teamName}:
                    </p>{" "}
                    <div className="mt-2 flex flex-row gap-2">
                      {
                        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call
                        JSON.parse(teamMember!).map((member: Member) => (
                          <p
                            className="rounded-lg bg-gray-200 px-2 py-1 text-sm dark:bg-gray-800"
                            key={member.name}
                          >
                            {member.name}
                          </p>
                        ))
                      }
                    </div>
                    {error ? (
                      <p
                        role="alert"
                        className="mt-4 rounded-lg bg-red-100 px-3 py-2 text-base text-red-700 dark:bg-red-900/40 dark:text-red-300"
                      >
                        {error}
                      </p>
                    ) : null}
                  </div>
                </div>
                {/*footer*/}
                <div className="flex items-center justify-end rounded-b border-t border-solid border-slate-200 p-6 duration-150 dark:border-slate-800">
                  <button
                    className="background-transparent mr-1 mb-1 px-6 py-2 text-sm font-bold uppercase text-red-500 outline-none transition-all duration-150 ease-linear hover:text-red-600 focus:outline-none"
                    type="button"
                    onClick={close}
                  >
                    Close
                  </button>
                  <button
                    className="mr-1 mb-1 flex flex-row items-center rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold uppercase text-white shadow outline-none transition-all duration-150 ease-linear hover:bg-emerald-600 hover:shadow-lg focus:outline-none active:bg-emerald-600 disabled:opacity-60"
                    type="submit"
                    disabled={submitting}
                    onClick={() => void submissionHandler()}
                  >
                    <UploadIcon className="mr-2 h-5 w-5 " />{" "}
                    {submitting ? "Submitting..." : "Submit"}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className=" fixed inset-0 z-40 bg-black opacity-40 "></div>
        </>
      ) : null}
    </>
  );
};

export default Modal;
