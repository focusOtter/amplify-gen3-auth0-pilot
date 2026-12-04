import GroomingApp from "./grooming-app";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-8 px-6 py-16">
      <header className="text-center">
        <h1 className="text-3xl font-bold">Anna&apos;s Dog Grooming</h1>
        <p className="text-zinc-500">Built on AWS Amplify Gen 3 with its built-in auth</p>
      </header>
      <GroomingApp />
    </main>
  );
}
