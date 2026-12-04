"use client";

import { useCallback, useEffect, useState } from "react";
import { backend } from "@/lib/backend";

type Appointment = {
  id: number;
  dog_name: string;
  service: string;
  appointment_at: string;
};

const SERVICES = ["Bath & Brush", "Full Groom", "Nail Trim"];

export default function GroomingApp() {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    backend.auth.getSession().then(({ data }) => {
      setEmail(data?.session?.user?.email ?? null);
      setLoading(false);
    });
  }, []);

  useEffect(refresh, [refresh]);

  if (loading) return <p className="text-zinc-500">Loading…</p>;
  return email ? (
    <Appointments email={email} onSignOut={refresh} />
  ) : (
    <AuthForm onSignedIn={refresh} />
  );
}

function AuthForm({ onSignedIn }: { onSignedIn: () => void }) {
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [error, setError] = useState<string | null>(null);

  async function submit(formData: FormData) {
    setError(null);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));
    const { error } =
      mode === "signUp"
        ? await backend.auth.signUp.email({
            email,
            password,
            name: String(formData.get("name") || email),
          })
        : await backend.auth.signIn.email({ email, password });
    if (error) setError(error.message);
    else onSignedIn();
  }

  return (
    <form action={submit} className="flex w-full max-w-sm flex-col gap-3">
      <h2 className="text-xl font-semibold">
        {mode === "signIn" ? "Sign in" : "Create an account"}
      </h2>
      {mode === "signUp" && (
        <input name="name" placeholder="Your name" className="input" />
      )}
      <input name="email" type="email" required placeholder="Email" className="input" />
      <input
        name="password"
        type="password"
        required
        minLength={8}
        placeholder="Password"
        className="input"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" className="btn">
        {mode === "signIn" ? "Sign in" : "Sign up"}
      </button>
      <button
        type="button"
        className="rounded border border-zinc-400 px-4 py-2"
        onClick={async () => {
          const { data, error } = await backend.auth.signIn.oauth2({
            providerId: "auth0",
            callbackURL: window.location.origin,
          });
          if (error) setError(error.message);
          else if (data?.url) window.location.href = data.url;
        }}
      >
        Sign in with Auth0
      </button>
      <button
        type="button"
        className="text-sm text-teal-700 underline"
        onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
      >
        {mode === "signIn" ? "New here? Create an account" : "Have an account? Sign in"}
      </button>
    </form>
  );
}

function Appointments({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    backend
      .from("appointments")
      .select("id, dog_name, service, appointment_at")
      .order("appointment_at")
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setAppointments(data ?? []);
      });
  }, []);

  useEffect(load, [load]);

  async function book(formData: FormData) {
    setError(null);
    const { error } = await backend.from("appointments").insert({
      dog_name: String(formData.get("dog_name")),
      service: String(formData.get("service")),
      appointment_at: new Date(String(formData.get("appointment_at"))).toISOString(),
    });
    if (error) setError(error.message);
    else load();
  }

  async function cancel(id: number) {
    const { error } = await backend.from("appointments").delete().eq("id", id);
    if (error) setError(error.message);
    else load();
  }

  async function signOut() {
    await backend.auth.signOut();
    onSignOut();
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <div className="flex items-center justify-between">
        <p>
          Signed in as <strong>{email}</strong>
        </p>
        <button onClick={signOut} className="text-sm text-teal-700 underline">
          Sign out
        </button>
      </div>

      <form action={book} className="flex flex-col gap-3 rounded-lg border p-4">
        <h2 className="text-lg font-semibold">Book a grooming</h2>
        <input name="dog_name" required placeholder="Dog's name" className="input" />
        <select name="service" className="input">
          {SERVICES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <input name="appointment_at" type="datetime-local" required className="input" />
        <button type="submit" className="btn">
          Book appointment
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <section>
        <h2 className="mb-2 text-lg font-semibold">Your appointments</h2>
        {appointments.length === 0 ? (
          <p className="text-zinc-500">No appointments yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {appointments.map((a) => (
              <li key={a.id} className="flex items-center justify-between rounded border p-3">
                <span>
                  <strong>{a.dog_name}</strong> · {a.service} ·{" "}
                  {new Date(a.appointment_at).toLocaleString()}
                </span>
                <button onClick={() => cancel(a.id)} className="text-sm text-red-600 underline">
                  Cancel
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
