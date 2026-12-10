"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

interface AdConfigItem {
  code: string;
  height: number;
  maxWidth: number;
}

const AD_SCRIPTS_DESKTOP: Record<string, AdConfigItem> = {
  TopNative: {
    height: 110,
    maxWidth: 960,
    code: `<script async="async" data-cfasync="false" src="https://tuxedoarbourannouncement.com/c355bac4abe671c9bf43a4c7ea192b11/invoke.js"></script>
<div id="container-c355bac4abe671c9bf43a4c7ea192b11"></div>`,
  },
  UnderPlayer: {
    height: 90,
    maxWidth: 728,
    code: `<script>
  atOptions = {
    'key' : '70e808ea4812d840159583a381edb720',
    'format' : 'iframe',
    'height' : 90,
    'width' : 728,
    'params' : {}
  };
</script>
<script src="https://tuxedoarbourannouncement.com/70e808ea4812d840159583a381edb720/invoke.js"></script>`,
  },
  Sidebar: {
    height: 250,
    maxWidth: 300,
    code: `<script>
  atOptions = {
    'key' : '5d0f0e278bb55ca8da4d4506b7e1555d',
    'format' : 'iframe',
    'height' : 250,
    'width' : 300,
    'params' : {}
  };
</script>
<script src="https://tuxedoarbourannouncement.com/5d0f0e278bb55ca8da4d4506b7e1555d/invoke.js"></script>`,
  },
  BottomBanner: {
    height: 60,
    maxWidth: 468,
    code: `<script>
  atOptions = {
    'key' : '329e2af2d942556fca80d37e224b2880',
    'format' : 'iframe',
    'height' : 60,
    'width' : 468,
    'params' : {}
  };
</script>
<script src="https://tuxedoarbourannouncement.com/329e2af2d942556fca80d37e224b2880/invoke.js"></script>`,
  },
};

const AD_SCRIPTS_MOBILE: Record<string, AdConfigItem> = {
  TopNative: AD_SCRIPTS_DESKTOP.TopNative,
  UnderPlayer: AD_SCRIPTS_DESKTOP.Sidebar,
  Sidebar: AD_SCRIPTS_DESKTOP.Sidebar,
  BottomBanner: {
    height: 60,
    maxWidth: 320,
    code: AD_SCRIPTS_DESKTOP.BottomBanner.code,
  },
};

const AdIframe = React.memo(function AdIframe({
  scriptCode,
  height,
  onEmpty,
}: {
  scriptCode: string;
  height: number;
  onEmpty: () => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onEmptyRef = useRef(onEmpty);
  onEmptyRef.current = onEmpty;

  const srcDoc = useMemo(
    () => `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        background: transparent;
        overflow: hidden;
      }
    </style>
  </head>
  <body>${scriptCode}</body>
</html>`,
    [scriptCode]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const iframe = iframeRef.current;
      if (!iframe) return;
      try {
        const doc = iframe.contentDocument;
        const body = doc?.body;
        const hasRenderedFrame =
          body &&
          (body.querySelector("iframe") !== null ||
            body.querySelector("img") !== null ||
            body.querySelector("a") !== null ||
            body.scrollHeight >= 30);
        if (!hasRenderedFrame) {
          onEmptyRef.current();
        }
      } catch {
        // Cross-origin frame loaded
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [srcDoc]);

  return (
    <iframe
      ref={iframeRef}
      srcDoc={srcDoc}
      style={{
        width: "100%",
        height: `${height}px`,
        border: "none",
        overflow: "hidden",
        background: "transparent",
        display: "block",
      }}
      scrolling="no"
      title="Sponsored Content"
    />
  );
});

function AdBannerInner({ placement }: { placement: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const config = isMobile
    ? AD_SCRIPTS_MOBILE[placement]
    : AD_SCRIPTS_DESKTOP[placement];

  if (!config || collapsed) return null;

  return (
    <div
      className={`ad-banner-wrapper placement-${placement.toLowerCase()}`}
      style={{
        width: "100%",
        maxWidth: config.maxWidth,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
      }}
    >
      <span
        style={{
          fontSize: 10,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "var(--text-muted)",
        }}
      >
        Sponsor
      </span>
      <AdIframe
        scriptCode={config.code}
        height={config.height}
        onEmpty={() => setCollapsed(true)}
      />
    </div>
  );
}

const AdBanner = React.memo(AdBannerInner);
export default AdBanner;
