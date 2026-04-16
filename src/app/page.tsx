import ButtonWithIconDemo from "@/components/ui/button-witn-icon";

export default function Home() {
  return (
    <main className="landing-theme relative min-h-[100svh] overflow-hidden bg-background text-foreground">
      <video
        className="absolute inset-0 z-0 hidden h-full w-full object-cover md:block"
        src="/landing-hero.mp4"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
      >
        <source src="/landing-hero.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.16),transparent_34%),linear-gradient(145deg,rgba(1,7,17,0.1),rgba(1,7,17,0.76)_58%,rgba(1,7,17,0.92))]" />
      <div className="absolute left-[-6rem] top-12 h-72 w-72 rounded-full bg-cyan-300/10 blur-3xl" />
      <div className="absolute right-[-8rem] bottom-0 h-96 w-96 rounded-full bg-white/6 blur-3xl" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-7xl flex-col box-border px-6 py-6 sm:px-8 sm:py-8 lg:px-10">
        <section className="flex min-h-0 flex-1 flex-col items-center justify-center py-10 text-center sm:py-16">
          <h1
            className="animate-fade-rise mx-auto max-w-6xl text-[clamp(2.65rem,6.3vw,6.1rem)] font-normal leading-[0.92] tracking-[-0.05em]"
            style={{ fontFamily: "var(--font-display)", fontWeight: 400 }}
          >
            Where <em className="not-italic text-muted-foreground">dreams</em>{" "}
            rise{" "}
            <em className="not-italic text-muted-foreground">
              through the silence.
            </em>
          </h1>

          <p className="animate-fade-rise-delay mx-auto mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            We&apos;re designing tools for deep thinkers, bold creators, and
            quiet rebels. Amid the chaos, we build digital spaces for sharp
            focus and inspired work.
          </p>
        </section>

        <div className="animate-fade-rise-delay-2 mt-auto flex w-full justify-start pt-6 sm:pt-8">
          <ButtonWithIconDemo />
        </div>
      </div>
    </main>
  );
}
