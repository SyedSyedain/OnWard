import { Check, Mic, Volume2 } from 'lucide-react';
import { SECTION_NOTES, TOOLS } from '../content.js';
import { followPointer } from '../hooks/useCountUp.js';
import { ElevenLabsMark, VsCodeMark } from '../../../components/brand/BrandMarks.jsx';
import FolderFloat from './FolderFloat.jsx';
import SectionHead from './SectionHead.jsx';

const WAVE = [34, 58, 82, 46, 96, 62, 38, 74, 100, 54, 30, 68, 88, 42, 60, 78, 36, 52];
const EDITOR_LINES = [62, 84, 48, 72];

/** Two ways to work that a chat box alone does not give: talking to the team, and coding in VS Code. */
export default function ToolsSection() {
  return (
    <section id="tools" className="section">
      <div className="container">
        <SectionHead title={'Talk to the team.\nCode in your editor.'} note={SECTION_NOTES.tools} />

        <ul className="tools" data-reveal>
          <li className="tool spot" onPointerMove={followPointer}>
            <div className="tool__art" aria-hidden="true">
              <div className="voice">
                <span className="voice__mic">
                  <Mic />
                </span>
                <span className="voice__wave">
                  {WAVE.map((height, index) => (
                    <span key={index} style={{ '--h': `${height}%`, '--j': index }} />
                  ))}
                </span>
                <span className="voice__reply">
                  <Volume2 /> Manager is speaking
                </span>
                <span className="voice__by">
                  Voices by <ElevenLabsMark /> ElevenLabs
                </span>
              </div>
            </div>
            <h3 className="tool__title">
              <ElevenLabsMark className="tool__mark tool__mark--ink" />
              {TOOLS.voice.title}
            </h3>
            <p className="tool__line">{TOOLS.voice.line}</p>
          </li>

          <li className="tool spot" onPointerMove={followPointer}>
            <div className="tool__art" aria-hidden="true">
              <div className="sync">
                <FolderFloat items={TOOLS.editor.files} label={TOOLS.editor.folder} sublabel={`${TOOLS.editor.files.length} files`} />
                <span className="sync__wire" />
                <div className="win sync__editor">
                  <div className="win__bar">
                    <VsCodeMark className="sync__mark" />
                    <span className="win__label">Visual Studio Code</span>
                  </div>
                  <div className="sync__code">
                    {EDITOR_LINES.map((width, index) => (
                      <span key={width} className="mini__code" style={{ '--w': `${width}%` }} data-edit={index === 2 || undefined} />
                    ))}
                  </div>
                </div>
                <span className="sync__wire">
                  <span className="sync__dot" />
                </span>
                <span className="sync__saved">
                  <span className="art__tick">
                    <Check />
                  </span>
                  Saved to OnWard
                </span>
              </div>
            </div>
            <h3 className="tool__title">
              <VsCodeMark className="tool__mark" />
              {TOOLS.editor.title}
            </h3>
            <p className="tool__line">{TOOLS.editor.line}</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
