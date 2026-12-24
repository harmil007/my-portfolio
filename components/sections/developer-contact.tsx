"use client";

import { motion } from "framer-motion";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { User, Mail, Smartphone, Cpu } from "lucide-react";
import WaterFlowText from "@/components/animations/WaterFlowText";
import { getAccent } from "@/lib/palette";

export default function DeveloperContact() {
  const contactDetails = [
    {
      label: "Developer",
      value: "OcenSoft",
      icon: User,
    },
    {
      label: "Email",
      value: "ocensoft@gmail.com",
      icon: Mail,
      href: "mailto:ocensoft@gmail.com",
    },
    {
      label: "Platform",
      value: "Android",
      icon: Smartphone,
    },
    {
      label: "Powered by",
      value: "React Native + Expo",
      icon: Cpu,
    },
  ];

  return (
    <section
      id="developer-contact"
      className="relative py-20 sm:py-24 lg:py-28 overflow-clip"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 sm:mb-10">
          <WaterFlowText
            as="h2"
            text="Developer Contact"
            className="text-3xl font-bold tracking-tight mb-4"
          />
          <Separator className="mb-8" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {contactDetails.map((item, index) => {
            const Icon = item.icon;
            const accent = getAccent(index + 1);
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 25, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card
                  className={`bg-card border border-border/15 shadow-neo-raised transition-all duration-300 ease-out ${accent.hoverBorder} hover:-translate-y-1 h-full`}
                >
                  <CardContent className="p-6 flex items-start gap-4 h-full">
                    <div
                      className={`p-3 rounded-full border shadow-inset-sm shrink-0 ${accent.iconBox}`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-foreground/50 uppercase tracking-wider block">
                        {item.label}
                      </span>
                      {item.href ? (
                        <a
                          href={item.href}
                          className={`text-sm sm:text-base font-semibold text-foreground ${accent.text} transition-colors block break-all`}
                        >
                          {item.value}
                        </a>
                      ) : (
                        <span className="text-sm sm:text-base font-semibold text-foreground/90 block">
                          {item.value}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
