import { useEffect, useRef } from 'react';
import { initIQazyna } from './game/iqazynaEngine';

export default function App() {
  const appRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!appRef.current) return;
    return initIQazyna(appRef.current);
  }, []);

  return (
    <div id="app" ref={appRef}>
      <canvas id="cv" aria-label="Ойын алаңы" />
      <div className="vig" />

      <div id="hud" hidden>
        <div className="top">
          <div className="era-wrap">
            <button className="era" id="eraChip" type="button" aria-expanded="false">
              <div className="era-head">
                <b id="eraName" />
                <span className="era-toggle" id="eraToggleLabel">Тапсырмалар ▾</span>
              </div>
              <small id="eraSub" />
              <span id="obj" />
            </button>
            <div className="qpanel" id="tasksWrap" hidden>
              <div className="qpanel-head">
                <b>Тапсырмалар</b>
                <span id="qCount" />
              </div>
              <div id="tasks" className="qlist" />
            </div>
          </div>

          <button id="compass" className="compass" type="button" hidden title="Картадан көру">
            <span className="comp-dial" aria-hidden="true">
              <svg id="compArrow" viewBox="0 0 24 24" width="20" height="20">
                <path d="M12 2L19 19L12 15.5L5 19L12 2Z" fill="currentColor" />
              </svg>
            </span>
            <span className="comp-meta">
              <b id="compTitle" />
              <small id="compDist" />
            </span>
          </button>

          <div className="btns">
            <div className="hb gem" id="gem" />
            <button className="hb" id="bInv" type="button">
              Сандық
            </button>
            <button className="hb" id="bQuests" type="button" aria-expanded="false">
              Тапсырмалар
            </button>
            <button className="hb hb-map" id="bMap" type="button">
              Карта
            </button>
            <button className="hb" id="bSnd" type="button" aria-pressed="true">
              Дыбыс
            </button>
          </div>
        </div>
        <div id="joy" hidden>
          <div id="knob" />
        </div>
        <button id="act" type="button" hidden />
      </div>

      <div id="toast" hidden />

      <div id="dlg" className="parch" hidden>
        <img id="dport" alt="" />
        <div className="dbody">
          <div id="dname" />
          <div id="dtext" />
          <div id="dchoices" hidden />
          <div id="dnext">ЖАЛҒАСТЫРУ ▸</div>
        </div>
      </div>

      <div id="panel" className="over" hidden>
        <div className="sheet parch" id="sheet" />
      </div>
      <div id="pz" className="over" hidden>
        <div className="sheet parch" id="pzs" />
      </div>

      <div id="title" className="over">
        <div className="ring">
          <div className="logo">IQazyna</div>
        </div>
        <div className="strip parch">Тарихи жадыны жаңғыртатын 2D шытырман оқу ойыны</div>
        <div className="tag">5 ДӘУІР · САҚТАН ҚАЗІРГІ ҚАЗАҚСТАНҒА ДЕЙІН</div>
        <div className="heroes" id="heroes" />
        <div className="tbtns">
          <button id="bCont" className="gold" type="button" hidden>
            Жалғастыру
          </button>
          <button id="bNew" className="gold" type="button">
            Жаңа ойын
          </button>
        </div>
        <div className="tsec">
          <button id="bAuthors" className="line" type="button">
            Авторлар
          </button>
          <button id="bAbout" className="line" type="button">
            Ойын туралы
          </button>
          <button id="bGuide" className="line" type="button">
            Ойнау нұсқаулығы
          </button>
        </div>
        <div className="hint">
          Жүру үшін джойстикті немесе WASD мен бағыттауыш пернелерді қолданыңыз. Әрекет батырмасы экранда,
          пернетақтада E. Мектеп оқушылары мен студенттерге арналған білім беру жобасы.
        </div>
      </div>

      <div id="fade" />
    </div>
  );
}
