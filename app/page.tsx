"use client";

import { FormEvent, type CSSProperties, useMemo, useState } from "react";

type View = "home" | "routes" | "stops" | "info" | "profile";
type RouteId = "red" | "blue" | "green" | "yellow";

type RouteData = {
  id: RouteId;
  line: string;
  thaiName: string;
  direction: string;
  color: string;
  soft: string;
  eta: number | null;
  status: "กำลังให้บริการ" | "รถน้อย" | "พักให้บริการ";
  statusTone: "good" | "warning" | "offline";
  nextTrips: string[];
  stops: string[];
};

const ROUTES: RouteData[] = [
  {
    id: "red",
    line: "สาย 1",
    thaiName: "แดง",
    direction: "ศูนย์อาหาร • อาคารเรียนรวม",
    color: "#ee4b4b",
    soft: "#fff0f0",
    eta: 4,
    status: "กำลังให้บริการ",
    statusTone: "good",
    nextTrips: ["10:10", "10:30", "10:50"],
    stops: ["หอพักนักศึกษา", "คอมเพล็กซ์", "อาคารเรียนรวม", "หอสมุดกลาง"],
  },
  {
    id: "blue",
    line: "สาย 2",
    thaiName: "น้ำเงิน",
    direction: "กังสดาล • คณะวิศวกรรมศาสตร์",
    color: "#2871d7",
    soft: "#edf4ff",
    eta: 7,
    status: "กำลังให้บริการ",
    statusTone: "good",
    nextTrips: ["10:17", "10:37", "10:57"],
    stops: ["กังสดาล", "โรงพยาบาลศรีนครินทร์", "วิศวกรรมศาสตร์", "บึงสีฐาน"],
  },
  {
    id: "green",
    line: "สาย 3",
    thaiName: "เขียว",
    direction: "หลังมอ • คณะเกษตรศาสตร์",
    color: "#31ad68",
    soft: "#edf9f2",
    eta: 12,
    status: "รถน้อย",
    statusTone: "warning",
    nextTrips: ["10:22", "10:52", "11:22"],
    stops: ["ตลาดหลังมอ", "หอศิลป์", "เกษตรศาสตร์", "ประตูมอดินแดง"],
  },
  {
    id: "yellow",
    line: "สาย 4",
    thaiName: "เหลือง",
    direction: "บึงหนองแวง • สนามกีฬา",
    color: "#f1b51c",
    soft: "#fff8df",
    eta: null,
    status: "พักให้บริการ",
    statusTone: "offline",
    nextTrips: ["11:00", "11:30", "12:00"],
    stops: ["บึงหนองแวง", "ศูนย์ประชุม", "สนามกีฬา", "คณะศึกษาศาสตร์"],
  },
];

const NAV_ITEMS: { id: View; icon: string; label: string }[] = [
  { id: "home", icon: "⌂", label: "หน้าหลัก" },
  { id: "routes", icon: "⌁", label: "เส้นทาง" },
  { id: "stops", icon: "⌖", label: "ป้ายรถ" },
  { id: "info", icon: "ⓘ", label: "ข้อมูล" },
  { id: "profile", icon: "♙", label: "โปรไฟล์" },
];

const ROUTE_SEGMENTS: Record<RouteId, { left: number; top: number; width: number; rotate: number }[]> = {
  red: [
    { left: 10, top: 24, width: 29, rotate: 5 },
    { left: 34, top: 30, width: 25, rotate: 52 },
    { left: 49, top: 52, width: 28, rotate: 86 },
    { left: 53, top: 75, width: 26, rotate: 147 },
  ],
  blue: [
    { left: 16, top: 15, width: 32, rotate: 7 },
    { left: 43, top: 23, width: 30, rotate: 38 },
    { left: 65, top: 42, width: 24, rotate: 76 },
    { left: 67, top: 64, width: 26, rotate: 139 },
  ],
  green: [
    { left: 15, top: 31, width: 27, rotate: 88 },
    { left: 14, top: 52, width: 32, rotate: 6 },
    { left: 41, top: 58, width: 27, rotate: 45 },
    { left: 58, top: 76, width: 23, rotate: 79 },
  ],
  yellow: [
    { left: 25, top: 20, width: 27, rotate: 18 },
    { left: 47, top: 33, width: 23, rotate: 71 },
    { left: 52, top: 53, width: 30, rotate: 138 },
    { left: 28, top: 67, width: 26, rotate: 101 },
  ],
};

const STOPS = [
  { name: "คอมเพล็กซ์", detail: "หน้าศูนย์อาหารและบริการ 1", routes: ["red", "blue"], eta: "4 นาที" },
  { name: "อาคารเรียนรวม", detail: "ฝั่งประตูทิศตะวันตก", routes: ["red", "green"], eta: "7 นาที" },
  { name: "หอสมุดกลาง", detail: "ตรงข้ามลานกิจกรรม", routes: ["red", "yellow"], eta: "9 นาที" },
  { name: "คณะวิศวกรรมศาสตร์", detail: "ข้างอาคาร EN18", routes: ["blue"], eta: "12 นาที" },
  { name: "โรงพยาบาลศรีนครินทร์", detail: "ประตูผู้ป่วยนอก", routes: ["blue", "green"], eta: "14 นาที" },
];

function Brand() {
  return (
    <div className="brand" aria-label="KKU Move">
      <span className="brandMark">K</span>
      <span className="brandWords">
        <strong>KKU MOVE</strong>
        <small>SMART CAMPUS TRANSPORT</small>
      </span>
    </div>
  );
}

function MapCanvas({ activeRoute, compact = false }: { activeRoute?: RouteId; compact?: boolean }) {
  return (
    <div className={`campusMap ${compact ? "compactMap" : ""}`} aria-label="แผนที่เส้นทางรถโดยสารภายในมหาวิทยาลัยขอนแก่น">
      <iframe
        className="googleMapFrame"
        title="Google Maps มหาวิทยาลัยขอนแก่น"
        src="https://www.google.com/maps?q=Khon%20Kaen%20University%2C%20Thailand&z=15&output=embed"
        loading="lazy"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <div className="mapWash" />
      {ROUTES.flatMap((route) =>
        ROUTE_SEGMENTS[route.id].map((segment, index) => (
          <span
            className={`routeSegment ${activeRoute && route.id !== activeRoute ? "routeMuted" : ""}`}
            key={`${route.id}-${index}`}
            style={
              {
                left: `${segment.left}%`,
                top: `${segment.top}%`,
                width: `${segment.width}%`,
                transform: `rotate(${segment.rotate}deg)`,
                "--line-color": route.color,
              } as CSSProperties
            }
          />
        )),
      )}
      <span className="mapStop stopA" />
      <span className="mapStop stopB" />
      <span className="mapStop stopC" />
      <span className="mapStop stopD" />
      <span className="busMarker busOne" aria-label="รถสาย 1">1</span>
      <span className="busMarker busTwo" aria-label="รถสาย 2">2</span>
      {!compact && <span className="youMarker"><i />ตำแหน่งของคุณ</span>}
      <a
        className="googleMapsLink"
        href="https://www.google.com/maps/search/?api=1&query=Khon+Kaen+University%2C+Thailand"
        target="_blank"
        rel="noreferrer"
      >
        เปิดใน Google Maps ↗
      </a>
      <div className="mapAttribution">Google Maps • เส้นทางตัวอย่าง</div>
    </div>
  );
}

function RouteBadge({ routeId }: { routeId: string }) {
  const route = ROUTES.find((item) => item.id === routeId);
  if (!route) return null;
  return <span className="tinyRoute" style={{ backgroundColor: route.color }}>{route.line.replace("สาย ", "")}</span>;
}

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [activeRoute, setActiveRoute] = useState<RouteId>("red");
  const [stopSearch, setStopSearch] = useState("");
  const [selectedStop, setSelectedStop] = useState(STOPS[0]);
  const [located, setLocated] = useState(false);
  const [favourite, setFavourite] = useState(false);
  const [alerts, setAlerts] = useState(true);
  const selectedRoute = ROUTES.find((route) => route.id === activeRoute) ?? ROUTES[0];
  const filteredStops = useMemo(
    () => STOPS.filter((stop) => stop.name.toLowerCase().includes(stopSearch.toLowerCase())),
    [stopSearch],
  );

  function findRoute(event: FormEvent) {
    event.preventDefault();
    setView("stops");
  }

  return (
    <main className="siteCanvas">
      <section className="appShell">
        <header className="topbar">
          <Brand />
          <div className="headerActions">
            <span className="liveStatus"><i /> ระบบปกติ</span>
            <button className="iconButton" aria-label="การแจ้งเตือน" onClick={() => setAlerts(!alerts)}>{alerts ? "●" : "○"}</button>
            <button className="avatarButton" aria-label="เปิดโปรไฟล์" onClick={() => setView("profile")}>ขฟ</button>
          </div>
        </header>

        <div className="pageContent">
          {view === "home" && (
            <div className="homeView viewEnter">
              <section className="welcomePanel">
                <div className="welcomeCopy">
                  <span className="eyebrow">มหาวิทยาลัยขอนแก่น</span>
                  <h1>ไปไหนใน มข.<br />ก็ง่ายขึ้น</h1>
                  <p>เช็กตำแหน่งรถ เส้นทาง และเวลาที่รถจะมาถึงแบบเรียลไทม์ในที่เดียว</p>
                  <form className="routeSearch" onSubmit={findRoute}>
                    <span className="searchIcon">⌖</span>
                    <label className="srOnly" htmlFor="destination">ค้นหาจุดหมาย</label>
                    <input id="destination" placeholder="อยากไปที่ไหน?" />
                    <button type="submit">ค้นหาเส้นทาง</button>
                  </form>
                  <div className="quickStats">
                    <div><strong>3</strong><span>สายที่ให้บริการ</span></div>
                    <div><strong>8</strong><span>คันบนเส้นทาง</span></div>
                    <div><strong>4 นาที</strong><span>รถคันใกล้สุด</span></div>
                  </div>
                </div>

                <div className="mapHeroCard">
                  <div className="mapCardTop">
                    <div><span>ภาพรวมรถโดยสาร</span><strong>รถกำลังวิ่ง 8 คัน</strong></div>
                    <button className={located ? "locatedButton isLocated" : "locatedButton"} onClick={() => setLocated(!located)}>
                      {located ? "พบตำแหน่งแล้ว" : "⌖ ตำแหน่งฉัน"}
                    </button>
                  </div>
                  <MapCanvas compact />
                  <div className="arrivalFloat">
                    <span className="busGlyph">BUS</span>
                    <div><small>รถคันถัดไป • สาย 1</small><strong>อีก 4 นาที</strong></div>
                    <span className="arrow">→</span>
                  </div>
                </div>
              </section>

              <section className="sectionBlock">
                <div className="sectionHeading">
                  <div><span className="eyebrow">LIVE STATUS</span><h2>สายรถวันนี้</h2></div>
                  <button className="textButton" onClick={() => setView("routes")}>ดูแผนที่ทั้งหมด →</button>
                </div>
                <div className="routeGrid">
                  {ROUTES.map((route) => (
                    <button
                      key={route.id}
                      className="routeCard"
                      onClick={() => { setActiveRoute(route.id); setView("routes"); }}
                      style={{ "--route-color": route.color, "--route-soft": route.soft } as CSSProperties}
                    >
                      <span className="routeNumber">{route.line.replace("สาย ", "")}</span>
                      <span className="routeCardInfo">
                        <strong>{route.line} • {route.thaiName}</strong>
                        <small>{route.direction}</small>
                        <em className={`status ${route.statusTone}`}><i />{route.status}</em>
                      </span>
                      <span className="etaValue">{route.eta ? <><strong>{route.eta}</strong><small>นาที</small></> : <><strong>—</strong><small>พัก</small></>}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="noticeStrip">
                <div className="noticeIcon">!</div>
                <div><strong>ประกาศการเดินรถ</strong><span>สาย 4 พักให้บริการชั่วคราวระหว่าง 10:30–14:00 น.</span></div>
                <button onClick={() => setView("info")}>ดูรายละเอียด</button>
              </section>
            </div>
          )}

          {view === "routes" && (
            <div className="routesView viewEnter">
              <div className="pageTitleRow">
                <div><span className="eyebrow">CAMPUS ROUTES</span><h1>แผนที่เดินรถ</h1><p>เลือกสายรถเพื่อดูเส้นทาง ป้ายจอด และเวลาเดินรถ</p></div>
                <div className="updatedPill"><i /> อัปเดตเมื่อสักครู่</div>
              </div>
              <div className="routeTabs" role="tablist" aria-label="เลือกสายรถ">
                {ROUTES.map((route) => (
                  <button key={route.id} role="tab" aria-selected={route.id === activeRoute} className={route.id === activeRoute ? "routeTab active" : "routeTab"} style={{ "--route-color": route.color, "--route-soft": route.soft } as CSSProperties} onClick={() => setActiveRoute(route.id)}>
                    <span>{route.line.replace("สาย ", "")}</span>{route.line} {route.thaiName}
                  </button>
                ))}
              </div>
              <div className="routeWorkspace">
                <div className="largeMapCard">
                  <MapCanvas activeRoute={activeRoute} />
                  <div className="mapLegend">{ROUTES.map((route) => <span key={route.id}><i style={{ background: route.color }} />{route.line}</span>)}</div>
                  <div className="mapControls"><button aria-label="ซูมเข้า">+</button><button aria-label="ซูมออก">−</button></div>
                </div>
                <aside className="routeDetails">
                  <div className="routeSummary" style={{ "--route-color": selectedRoute.color, "--route-soft": selectedRoute.soft } as CSSProperties}>
                    <span className="routeNumber big">{selectedRoute.line.replace("สาย ", "")}</span>
                    <div><span className="eyebrow">{selectedRoute.line} • {selectedRoute.thaiName}</span><h2>{selectedRoute.direction}</h2></div>
                    <button className={favourite ? "heartButton active" : "heartButton"} onClick={() => setFavourite(!favourite)} aria-label="เพิ่มเส้นทางโปรด">{favourite ? "♥" : "♡"}</button>
                  </div>
                  <div className="nextBus"><span className="busGlyph">BUS</span><div><small>คันถัดไปถึงคอมเพล็กซ์</small><strong>{selectedRoute.eta ? `${selectedRoute.eta} นาที` : "ยังไม่ให้บริการ"}</strong></div></div>
                  <div className="tripTimes"><span>เที่ยวถัดไป</span><div>{selectedRoute.nextTrips.map((time) => <strong key={time}>{time}</strong>)}</div></div>
                  <div className="stopTimeline">
                    <div className="timelineHead"><h3>ป้ายในเส้นทาง</h3><span>{selectedRoute.stops.length} ป้ายหลัก</span></div>
                    {selectedRoute.stops.map((stop, index) => (
                      <button key={stop} onClick={() => { const match = STOPS.find((item) => item.name === stop); if (match) setSelectedStop(match); setView("stops"); }}>
                        <i style={{ borderColor: selectedRoute.color }} />
                        <span><strong>{stop}</strong><small>{index === 0 ? "ต้นทาง" : index === selectedRoute.stops.length - 1 ? "ปลายทาง" : `อีก ${index * 4 + 3} นาที`}</small></span>
                      </button>
                    ))}
                  </div>
                </aside>
              </div>
            </div>
          )}

          {view === "stops" && (
            <div className="stopsView viewEnter">
              <div className="pageTitleRow">
                <div><span className="eyebrow">BUS STOPS</span><h1>ค้นหาป้ายรถ</h1><p>ดูรถคันถัดไปและสายที่ผ่านป้ายใกล้คุณ</p></div>
                <button className="primaryButton" onClick={() => setLocated(!located)}>⌖ {located ? "พบป้ายใกล้คุณแล้ว" : "ใช้ตำแหน่งของฉัน"}</button>
              </div>
              <div className="stopLayout">
                <section className="stopListPanel">
                  <div className="stopSearchBox"><span>⌕</span><input value={stopSearch} onChange={(event) => setStopSearch(event.target.value)} placeholder="ค้นหาชื่อป้ายหรือสถานที่" aria-label="ค้นหาป้ายรถ" /></div>
                  <div className="nearbyLabel"><span>ป้ายแนะนำ</span><small>{filteredStops.length} จุด</small></div>
                  <div className="stopList">
                    {filteredStops.map((stop) => (
                      <button key={stop.name} className={selectedStop.name === stop.name ? "stopItem selected" : "stopItem"} onClick={() => setSelectedStop(stop)}>
                        <span className="pinIcon">⌖</span>
                        <span className="stopCopy"><strong>{stop.name}</strong><small>{stop.detail}</small><span>{stop.routes.map((route) => <RouteBadge routeId={route} key={route} />)}</span></span>
                        <span className="stopEta"><small>คันถัดไป</small><strong>{stop.eta}</strong></span>
                      </button>
                    ))}
                    {filteredStops.length === 0 && <div className="emptyState">ไม่พบป้ายที่ค้นหา ลองใช้ชื่อสถานที่อื่น</div>}
                  </div>
                </section>
                <section className="selectedStopPanel">
                  <div className="stopMapMini"><MapCanvas compact /></div>
                  <div className="selectedStopInfo">
                    <span className="eyebrow">SELECTED STOP</span><h2>{selectedStop.name}</h2><p>{selectedStop.detail}</p>
                    <div className="arrivalRows">
                      {selectedStop.routes.map((routeId, index) => {
                        const route = ROUTES.find((item) => item.id === routeId)!;
                        return (
                          <button key={routeId} onClick={() => { setActiveRoute(route.id); setView("routes"); }}>
                            <span className="routeNumber small" style={{ background: route.soft, color: route.color }}>{route.line.replace("สาย ", "")}</span>
                            <span><strong>{route.line} {route.thaiName}</strong><small>{route.direction}</small></span>
                            <em>{index === 0 ? selectedStop.eta : `${Number.parseInt(selectedStop.eta) + 6} นาที`}</em>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </div>
            </div>
          )}

          {view === "info" && (
            <div className="infoView viewEnter">
              <div className="pageTitleRow"><div><span className="eyebrow">SERVICE INFO</span><h1>ข้อมูลการใช้บริการ</h1><p>ทุกเรื่องที่ควรรู้ก่อนขึ้นรถโดยสาร KKU Move</p></div></div>
              <div className="infoHero">
                <div><span className="eyebrow light">เปิดให้บริการทุกวัน</span><h2>เดินทางทั่วมหาวิทยาลัย<br />สะดวก ปลอดภัย ไม่มีค่าใช้จ่าย</h2><p>สำหรับนักศึกษา บุคลากร และผู้มาติดต่อมหาวิทยาลัยขอนแก่น</p></div>
                <div className="serviceHours"><small>เวลาทำการ</small><strong>06:30–21:40</strong><span>รถออกทุก 10–20 นาที</span></div>
              </div>
              <div className="infoGrid">
                <article><span>01</span><h3>รอที่ป้าย</h3><p>ตรวจสอบป้ายและสายรถให้ตรงกับจุดหมายของคุณ</p></article>
                <article><span>02</span><h3>เช็กสีของสาย</h3><p>สังเกตหมายเลขและสีด้านหน้ารถก่อนขึ้นทุกครั้ง</p></article>
                <article><span>03</span><h3>เดินทางปลอดภัย</h3><p>จับราวให้มั่นและกดกริ่งก่อนถึงป้ายที่ต้องการลง</p></article>
              </div>
              <section className="faqSection">
                <div><span className="eyebrow">HELP CENTER</span><h2>คำถามที่พบบ่อย</h2></div>
                <div className="faqList">
                  <details open><summary>ต้องเสียค่าโดยสารหรือไม่?<span>+</span></summary><p>รถโดยสารทุกสายภายในมหาวิทยาลัยให้บริการฟรี ไม่ต้องแสดงบัตรก่อนขึ้นรถ</p></details>
                  <details><summary>เวลาบนแผนที่ตรงกับรถจริงแค่ไหน?<span>+</span></summary><p>เวลาถึงเป็นค่าประมาณจากตำแหน่งรถและสภาพการจราจร อาจคลาดเคลื่อนเล็กน้อยในชั่วโมงเร่งด่วน</p></details>
                  <details><summary>แจ้งของหายหรือติดต่อเจ้าหน้าที่ได้ที่ไหน?<span>+</span></summary><p>ติดต่อศูนย์บริการ KKU Move ที่หมายเลข 043-000-111 ในเวลาทำการ</p></details>
                </div>
              </section>
            </div>
          )}

          {view === "profile" && (
            <div className="profileView viewEnter">
              <div className="pageTitleRow"><div><span className="eyebrow">MY KKU MOVE</span><h1>โปรไฟล์ของฉัน</h1><p>จัดการเส้นทางโปรดและการแจ้งเตือนการเดินทาง</p></div></div>
              <div className="profileLayout">
                <section className="studentCard">
                  <div className="studentCardTop"><Brand /><span>STUDENT</span></div>
                  <div className="studentIdentity"><div className="largeAvatar">ขฟ</div><div><small>ยินดีต้อนรับ</small><h2>ข้าวฟ่าง วรัญญา</h2><p>คณะวิศวกรรมศาสตร์ • ชั้นปีที่ 2</p></div></div>
                  <div className="studentId"><span>STUDENT ID</span><strong>663040••••</strong></div><div className="cardPattern" />
                </section>
                <section className="preferencesCard">
                  <div className="cardHeading"><div><span className="eyebrow">PREFERENCES</span><h2>การตั้งค่าเดินทาง</h2></div></div>
                  <button className="preferenceRow" onClick={() => setAlerts(!alerts)}><span className="preferenceIcon">●</span><span><strong>แจ้งเตือนรถใกล้ถึง</strong><small>รับแจ้งเตือนก่อนรถถึงป้ายโปรด</small></span><i className={alerts ? "switch on" : "switch"}><b /></i></button>
                  <button className="preferenceRow" onClick={() => setFavourite(!favourite)}><span className="preferenceIcon">♥</span><span><strong>เส้นทางโปรด</strong><small>{favourite ? "สาย 1 แดง ถูกบันทึกแล้ว" : "ยังไม่มีเส้นทางที่บันทึก"}</small></span><i className={favourite ? "switch on" : "switch"}><b /></i></button>
                  <button className="preferenceRow" onClick={() => setView("info")}><span className="preferenceIcon">?</span><span><strong>ศูนย์ช่วยเหลือ</strong><small>คำถามที่พบบ่อยและติดต่อเรา</small></span><em>→</em></button>
                </section>
              </div>
              <section className="savedRouteCard">
                <div><span className="eyebrow">QUICK ACCESS</span><h2>เส้นทางที่ใช้บ่อย</h2></div>
                <button onClick={() => { setActiveRoute("red"); setView("routes"); }}><span className="routeNumber">1</span><span><strong>คอมเพล็กซ์ → อาคารเรียนรวม</strong><small>สาย 1 แดง • ใช้เวลาประมาณ 12 นาที</small></span><em>ดูเส้นทาง →</em></button>
              </section>
            </div>
          )}
        </div>

        <nav className="bottomNav" aria-label="เมนูหลัก">
          {NAV_ITEMS.map((item) => (
            <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => setView(item.id)} aria-current={view === item.id ? "page" : undefined}>
              <span>{item.icon}</span><small>{item.label}</small>
            </button>
          ))}
        </nav>
      </section>
    </main>
  );
}
