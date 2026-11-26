import { EmergencyCallCard } from "@/components/EmergencyCallCard";
import { ModuleHeader } from "@/components/ModuleHeader";
import { formatDemoAddress } from "@/lib/property-rules";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";

interface EmergencyViewProps {
  config: PropertyConfig;
  t: PropertyTranslation;
}

export function EmergencyView({ config, t }: EmergencyViewProps) {
  const mod = t.modules.emergenze;
  const formattedAddress = formatDemoAddress(config, t);

  return (
    <div className="space-y-5">
      <ModuleHeader title={mod.title} intro={mod.intro} />

      <p className="rounded-xl border border-[#111111] bg-[#f5f5f5] p-3.5 text-sm font-medium leading-relaxed text-[#111111]">
        {t.emergency.scopeWarning}
      </p>

      <EmergencyCallCard
        number={config.emergency.number}
        demoMode={config.emergency.demoMode}
        labels={{
          numberLabel: t.emergency.numberLabel,
          callButton: t.emergency.callButton,
          noJsNotice: t.emergency.noJsNotice,
          cancel: t.common.cancel,
          close: t.common.close,
          dialog: t.emergency.dialog,
        }}
      />

      <section className="space-y-3 rounded-xl border border-[#d4d4d4] bg-white p-4">
        <h2 className="text-base font-semibold leading-snug text-[#111111]">
          {t.emergency.addressCardTitle}
        </h2>
        <dl className="space-y-2.5 text-[15px]">
          <div className="flex flex-col gap-0.5 border-b border-[#ececec] pb-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#4a4a4a]">
              {t.common.addressLabel}
            </dt>
            <dd className="font-medium text-[#111111]">{formattedAddress}</dd>
          </div>
          <div className="flex flex-col gap-0.5 border-b border-[#ececec] pb-2">
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#4a4a4a]">
              {t.common.cityLabel}
            </dt>
            <dd className="font-medium text-[#111111]">{config.property.address.city}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-xs font-semibold uppercase tracking-wider text-[#4a4a4a]">
              {t.common.floorLabel}
            </dt>
            <dd className="font-medium text-[#111111]">{t.common.floorExampleValue}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
