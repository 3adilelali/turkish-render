import React from "react";
import { Composition } from "remotion";
import { fontsReady } from "./theme";
// القوالب: بس الفيديوهات اللي لسا بتنصدّر بتنضاف هون. الفيديو المنشور بينشال من هون (كوده بيضل بـ src/videos كعدّة).
// القناة 5 (عثماني، k3r) · القناة 1 (Olursa، k2r) · القناة 3 (Hayat، k6) · شورتس القناة 5 الجديدة (sh1)
// للفيديو الطويل الجاي للقناة 5: انسخ src/videos/k3r-14/K3Video.tsx وغيّر ملف الكلمات والصوت.
import { K6_05_SECONDS, K6Video05 } from "./videos/k6-05/K6Video";
import { K8_01_SECONDS, K8Video01 } from "./videos/k8-01/K8Video";
import { K8_03_SECONDS, K8Video03 } from "./videos/k8-03/K8Video03";
import { K6_07_SECONDS, K6Video07 } from "./videos/k6-07/K6Video";
import { K6_08_SECONDS, K6Video08 } from "./videos/k6-08/K6Video";
import { K6_10_SECONDS, K6Video10 } from "./videos/k6-10/K6Video";
import { K6_11_SECONDS, K6Video11 } from "./videos/k6-11/K6Video";
import { K612_SECONDS, K612Video } from "./videos/k6-12/Video";
import { K613_SECONDS, K613Video } from "./videos/k6-13/Video";
import { R14_SECONDS, Reel14 } from "./videos/k6-r14/Reel";
import { R15_SECONDS, Reel15 } from "./videos/k6-r15/Reel";
import { R16_SECONDS, Reel16 } from "./videos/k6-r16/Reel";
import { R17_SECONDS, Reel17 } from "./videos/k6-r17/Reel";
import { R18_SECONDS, Reel18 } from "./videos/k6-r18/Reel";
import { R19_SECONDS, Reel19 } from "./videos/k6-r19/Reel";
import { K7_01_SECONDS, K7Video01 } from "./videos/k7-01/K7Video";
import { K7_02_SECONDS, K7Video02 } from "./videos/k7-02/K7Video";
import { K7_03_SECONDS, K7Video03 } from "./videos/k7-03/K7Video";
import { K7_04_SECONDS, K7Video04 } from "./videos/k7-04/K7Video";
import { K7_05_SECONDS, K7Video05 } from "./videos/k7-05/K7Video";
import { K7_06_SECONDS, K7Video06 } from "./videos/k7-06/K7Video";
import { K7_07_SECONDS, K7Video07 } from "./videos/k7-07/K7Video";
import { K3R_16_SECONDS, K3RVideo16 } from "./videos/k3r-16/K3Video";
import { K3R_17_SECONDS, K3RVideo17 } from "./videos/k3r-17/K3Video";
import { K3R_20_SECONDS, K3RVideo20 } from "./videos/k3r-20/K3Video";
import { K3R_21_SECONDS, K3RVideo21 } from "./videos/k3r-21/K3Video";
import { K2R_14_SECONDS, K2RVideo14 } from "./videos/k2r-14/K2Video";
import { K2R_15_SECONDS, K2RVideo15 } from "./videos/k2r-15/K2Video";
import { K2R_17_SECONDS, K2RVideo17 } from "./videos/k2r-17/K2Video";
import { K2R_18_SECONDS, K2RVideo18 } from "./videos/k2r-18/K2Video";
import { K2R_19_SECONDS, K2RVideo19 } from "./videos/k2r-19/K2Video";
import { K2R_20_SECONDS, K2RVideo20 } from "./videos/k2r-20/K2Video";
import { K2R_22_SECONDS, K2RVideo22, K2RVideo22Sessiz } from "./videos/k2r-22/K2Video";
import { K2R_23_SECONDS, K2RVideo23, K2RVideo23Sessiz } from "./videos/k2r-23/K2Video";
import { Defter, DEFTER_SECONDS } from "./videos/k1-defter/Defter";
import { Defter2A, Defter2B, Defter2C, DEFTER2_SECONDS } from "./videos/k1-defter2/Defter2";
import { Gercek, GERCEK_SECONDS } from "./videos/k1-gercek/Gercek";

const FPS = 30;
const ready = async () => {
  await fontsReady;
  return {};
};

export const video = (id: string, component: React.FC, seconds: number) => (
  <Composition id={id} component={component} durationInFrames={Math.round(seconds * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
);

export const RemotionRoot: React.FC = () => (
  <>
    {video("K1Defter", Defter, DEFTER_SECONDS)}
    {video("K1Defter2A", Defter2A, DEFTER2_SECONDS)}
    {video("K1Defter2B", Defter2B, DEFTER2_SECONDS)}
    {video("K1Defter2C", Defter2C, DEFTER2_SECONDS)}
    {video("K1Gercek", Gercek, GERCEK_SECONDS)}
    {video("K6Video05", K6Video05, K6_05_SECONDS)}
    {video("K6Video12", K612Video, K612_SECONDS)}
      {video("K6Video13", K613Video, K613_SECONDS)}
    {video("K8Video01", K8Video01, K8_01_SECONDS)}
    {video("K8Video03", K8Video03, K8_03_SECONDS)}
    {video("K6Video07", K6Video07, K6_07_SECONDS)}
    {video("K6Video08", K6Video08, K6_08_SECONDS)}
    {video("K6Video10", K6Video10, K6_10_SECONDS)}
    {video("K6Video11", K6Video11, K6_11_SECONDS)}
    {video("K7Video01", K7Video01, K7_01_SECONDS)}
    {video("K7Video02", K7Video02, K7_02_SECONDS)}
    {video("K7Video03", K7Video03, K7_03_SECONDS)}
    {video("K7Video04", K7Video04, K7_04_SECONDS)}
    {video("K7Video05", K7Video05, K7_05_SECONDS)}
    {video("K7Video06", K7Video06, K7_06_SECONDS)}
    {video("K7Video07", K7Video07, K7_07_SECONDS)}
    <Composition id="K3RVideo16" component={K3RVideo16} durationInFrames={Math.round(K3R_16_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K3RVideo17" component={K3RVideo17} durationInFrames={Math.round(K3R_17_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K3RVideo20" component={K3RVideo20} durationInFrames={Math.round(K3R_20_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K3RVideo21" component={K3RVideo21} durationInFrames={Math.round(K3R_21_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K2RVideo14" component={K2RVideo14} durationInFrames={Math.round(K2R_14_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K2RVideo15" component={K2RVideo15} durationInFrames={Math.round(K2R_15_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K2RVideo17" component={K2RVideo17} durationInFrames={Math.round(K2R_17_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K2RVideo18" component={K2RVideo18} durationInFrames={Math.round(K2R_18_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K2RVideo19" component={K2RVideo19} durationInFrames={Math.round(K2R_19_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K2RVideo20" component={K2RVideo20} durationInFrames={Math.round(K2R_20_SECONDS * FPS)} fps={FPS} width={1920} height={1080} calculateMetadata={ready} />
    <Composition id="K2RVideo22" component={K2RVideo22} durationInFrames={Math.round(K2R_22_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="K2RVideo22Sessiz" component={K2RVideo22Sessiz} durationInFrames={Math.round(K2R_22_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="K2RVideo23" component={K2RVideo23} durationInFrames={Math.round(K2R_23_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="K2RVideo23Sessiz" component={K2RVideo23Sessiz} durationInFrames={Math.round(K2R_23_SECONDS * FPS)} fps={FPS} width={1920} height={1080} />
    <Composition id="K6R14Reel" component={Reel14} durationInFrames={Math.round(R14_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="K6R15Reel" component={Reel15} durationInFrames={Math.round(R15_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="K6R16Reel" component={Reel16} durationInFrames={Math.round(R16_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="K6R17Reel" component={Reel17} durationInFrames={Math.round(R17_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="K6R18Reel" component={Reel18} durationInFrames={Math.round(R18_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
    <Composition id="K6R19Reel" component={Reel19} durationInFrames={Math.round(R19_SECONDS * FPS)} fps={FPS} width={1080} height={1920} />
    {/* الشورت الجاي: نفس السطر فوق (أداة السحابة بتدوّر على id="..." component={...}) */}
  </>
);
