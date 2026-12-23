import Logo from "@/components/common/Logo";

/** ฝั่งแบรนด์ของหน้า Login ข้อความเป็นปรัชญาองค์กรจาก thecarpetmaker.com */
export default function BrandPanel() {
  return (
    <section className="relative flex flex-col overflow-hidden bg-navy text-white">
      <div
        aria-hidden
        className="absolute inset-0 kilim [mask-image:linear-gradient(to_top_left,rgb(0_0_0/0.75),transparent_65%)]"
      />
      <div className="relative flex flex-1 flex-col justify-between gap-12 py-6 safe-x [--gutter:1.5rem] sm:py-8 sm:[--gutter:2rem] lg:py-14 lg:[--gutter:3.5rem] short:py-4">
        <div className="flex items-center gap-3">
          <Logo className="size-10 text-brass" />
          <p className="font-display text-xl font-semibold">The Carpet Maker</p>
        </div>
        <blockquote
          lang="en"
          className="max-w-lg font-display text-[30px] leading-[1.45] font-medium text-balance max-lg:hidden 3xl:max-w-2xl 3xl:text-[40px]"
        >
          We measure success by our customers&rsquo; delight and our
          employees&rsquo; quality of life
        </blockquote>
        <p className="text-white/75 max-lg:hidden">อ.บ้านไผ่ จ.ขอนแก่น</p>
      </div>
      <div className="relative selvedge" aria-hidden />
    </section>
  );
}
