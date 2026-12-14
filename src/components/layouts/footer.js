"use client";

import * as React from "react";
import DitherFooter from "../ui/ditherfooter";

export default function Footer(props) {
  return (
    <DitherFooter
      bgColor="#f4f8fe"
      textColor="#0a0a0a"
      mutedColor="#0a0a0a"
      headingColor="#0a0a0a"
      hoverColor="#6ba4e8"
      lineColor="rgba(10, 10, 10, 0.14)"
      accentColor="#6ba4e8"
      tones={[
        "#f4f8fe",
        "#b9d5f5",
        "#6ba4e8",
        "#3a6db7",
        "#0a3687",
        "#061f52",
      ]}
      headingFont="font-JetBrain"
      headingTracking="tracking-tighter"
      linkFont="font-RedHatReg"
      taglineFont="font-RedHatReg"
      headingSize="18px"
      linkSize="14px"
      taglineSize="16px"
      logo="/logo/aergoosicon.svg"
      logoFont="font-JetBrain"
      logoSize="26px"
      copyrightFont="RedHatReg"
      {...props}
    />
  );
}
