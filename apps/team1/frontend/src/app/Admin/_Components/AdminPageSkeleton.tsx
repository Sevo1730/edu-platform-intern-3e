/** Админ хуудас ачаалах үеийн хийсвэр — Stats + шүүлт + жагсаалтын хэмжээтэй ойролцоо байрлал */
export default function AdminPageSkeleton() {
  return (
    <div
      className="animate-pulse"
      aria-busy="true"
      aria-label="Админ самбар ачаалж байна"
    >
      <div className="scroll-mt-28 mb-8 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex min-h-[7.75rem] flex-col rounded-xl border border-gray-200/80 bg-white p-6 shadow-sm ring-1 ring-gray-950/5 sm:min-h-0 sm:p-7"
          >
            <div className="h-4 w-32 rounded-md bg-gray-200/90" />
            <div className="mt-auto flex flex-1 items-end justify-between gap-4 pt-5">
              <div className="h-9 w-20 rounded-md bg-gray-200/90 sm:h-10 sm:w-24" />
              <div className="size-12 shrink-0 rounded-xl bg-gray-200/90" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-8">
        <div className="flex-1 min-w-0">
          <div className="mb-6 flex flex-col gap-5 sm:mb-8 sm:gap-6">
            <div className="rounded-2xl border border-gray-200/90 bg-gradient-to-b from-slate-50/90 to-white px-4 py-4 shadow-sm ring-1 ring-black/[0.04] sm:px-5 sm:py-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:items-end lg:gap-x-5">
                <div className="space-y-2 md:col-span-2 lg:col-span-5">
                  <div className="h-3 w-14 rounded bg-gray-200/90" />
                  <div className="h-11 w-full rounded-xl bg-gray-200/90 sm:h-10" />
                </div>
                <div className="space-y-2 md:col-span-2 lg:col-span-3">
                  <div className="h-3 w-24 rounded bg-gray-200/90" />
                  <div className="h-11 w-full rounded-xl bg-gray-200/90 sm:h-10" />
                </div>
                <div className="space-y-2 md:col-span-2 lg:col-span-4">
                  <div className="h-3 w-28 rounded bg-gray-200/90" />
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-12 rounded-xl bg-gray-200/90 sm:h-10" />
                    <div className="h-12 rounded-xl bg-gray-200/90 sm:h-10" />
                  </div>
                </div>
              </div>
              <div className="mt-3 ml-auto h-3 max-w-md rounded bg-gray-200/70 sm:mt-3.5" />
            </div>

            <div className="flex flex-col gap-2">
              <div className="h-3 w-16 rounded bg-gray-200/90" />
              <div className="-mx-1 flex flex-wrap gap-2 px-1 sm:gap-2.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-11 min-w-[5.5rem] rounded-2xl bg-gray-200/90 sm:h-10"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 sm:space-y-3.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 rounded-xl border-2 border-gray-200 bg-white p-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                  <div className="size-12 shrink-0 rounded-full bg-gray-200/90" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="h-4 w-3/5 max-w-xs rounded-md bg-gray-200/90" />
                    <div className="h-3 w-2/5 max-w-[220px] rounded-md bg-gray-200/80" />
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <div className="h-5 w-16 rounded-full bg-gray-200/80" />
                      <div className="h-5 w-20 rounded-full bg-gray-200/80" />
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 rounded-xl bg-gray-100 px-3 py-2 ring-1 ring-gray-200/80">
                    <div className="size-[15px] rounded bg-gray-200/90" />
                    <div className="h-7 w-8 rounded-md bg-gray-200/90" />
                  </div>
                </div>
                <div className="size-5 shrink-0 rounded bg-gray-200/80 sm:size-[22px]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
