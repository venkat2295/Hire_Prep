"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

import { cn, getTechLogos } from "@/lib/utils";

const DisplayTechIcons = ({ techStack }: TechIconProps) => {
  const [techIcons, setTechIcons] = useState<
    Array<{ tech: string; url: string }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTechIcons = async () => {
      try {
        const icons = await getTechLogos(techStack);
        setTechIcons(icons);
      } catch (error) {
        console.error("Error fetching tech icons:", error);
        setTechIcons([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTechIcons();
  }, [techStack]);

  if (loading) {
    return (
      <div className="flex flex-row">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "relative group bg-gray-200 dark:bg-gray-700 rounded-full p-2 flex flex-center animate-pulse",
              index >= 1 && "-ml-3"
            )}
          >
            <div className="size-5 bg-gray-300 dark:bg-gray-600 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-row">
      {techIcons.slice(0, 3).map(({ tech, url }, index) => (
        <div
          key={tech}
          className={cn(
            "relative group bg-dark-300 rounded-full p-2 flex flex-center",
            index >= 1 && "-ml-3"
          )}
        >
          <span className="tech-tooltip">{tech}</span>

          <Image
            src={url}
            alt={tech}
            width={100}
            height={100}
            className="size-5"
          />
        </div>
      ))}
    </div>
  );
};

export default DisplayTechIcons;
