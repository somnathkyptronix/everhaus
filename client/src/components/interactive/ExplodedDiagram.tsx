import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface LayerItem {
  id: string;
  number: string;
  name: string;
  system: string;
  description: string;
  yOffset: number;
  fill: string;
}

const LAYERS: LayerItem[] = [
  {
    id: 'roof',
    number: '01',
    name: 'Roof',
    system: 'Weatherproof Architectural Roof Assembly',
    description:
      'Engineered structural cassette roof designed for high wind/snow loadings with single-ply membrane, optional living sedum blanket, and solar mounting rail readiness.',
    yOffset: 10,
    fill: '#182820',
  },
  {
    id: 'cladding',
    number: '02',
    name: 'External Cladding',
    system: 'Thermally Modified & Charred Timber Facade',
    description:
      'Ventilated rainscreen cladding crafted in kiln-stabilized Nordic pine or charred larch to resist moisture cycling without harsh synthetic coatings.',
    yOffset: 24,
    fill: '#3B3028',
  },
  {
    id: 'insulation',
    number: '03',
    name: 'Insulation',
    system: 'Continuous Wood-Fibre & Mineral Envelope',
    description:
      'Vapour-open thermal blanket enveloping the CLT frame to limit thermal bridging and maintain consistent seasonal indoor comfort.',
    yOffset: 38,
    fill: '#D8CDB9',
  },
  {
    id: 'frame',
    number: '04',
    name: 'Structural Frame',
    system: 'Cross-Laminated Timber (CLT) Load-Bearing Core',
    description:
      'CNC-milled cross-laminated Nordic spruce wall and ceiling panels ensuring millimeter tolerances, structural rigidity, and rapid on-site craning.',
    yOffset: 52,
    fill: '#C1AD91',
  },
  {
    id: 'windows',
    number: '05',
    name: 'Windows',
    system: 'Triple-Glazed Timber-Aluminium Apertures',
    description:
      'Floor-to-ceiling low-emissivity triple glazing combining slim charcoal or bronze exterior aluminium weathercaps with warm interior timber.',
    yOffset: 64,
    fill: '#7F9499',
  },
  {
    id: 'internal',
    number: '06',
    name: 'Internal Walls',
    system: 'Acoustic Oak & Matte Mineral Lining',
    description:
      'Service-routed internal partitions finished in natural oak slatted acoustic treatments or calm matte ivory architectural surfaces.',
    yOffset: 76,
    fill: '#EAE5DA',
  },
  {
    id: 'floor',
    number: '07',
    name: 'Floor System',
    system: 'Insulated CLT Deck with Underfloor Heating',
    description:
      'Pre-wired and pre-insulated floor cassette engineered to integrate hydronic underfloor heating beneath wide-plank oak.',
    yOffset: 88,
    fill: '#9C8262',
  },
  {
    id: 'foundation',
    number: '08',
    name: 'Foundation',
    system: 'Low-Impact Helical Screw Piles or Concrete Pad',
    description:
      'Site-adapted ground interface—often minimal-excavation helical screw piles preserving tree roots, drainage, and undulating landscapes.',
    yOffset: 102,
    fill: '#4C4F4D',
  },
];

export const ExplodedDiagram: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('frame');
  const activeLayer = LAYERS.find((l) => l.id === activeId) || LAYERS[3];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start bg-pure border border-charcoal/15 p-6 md:p-10">
      {/* Interactive Axonometric Exploded Stack */}
      <div className="lg:col-span-7 bg-[#FAF8F4] border border-charcoal/10 p-6 md:p-10 flex flex-col items-center">
        <div className="w-full flex items-center justify-between mb-6 text-xs text-charcoal/70">
          <span className="inline-flex items-center gap-2 uppercase tracking-[0.18em] text-forest font-medium">
            <Layers className="w-4 h-4 text-oak" />
            Interactive Modular Envelope Anatomy
          </span>
          <span>Click any layer to inspect</span>
        </div>

        <svg viewBox="0 0 400 340" className="w-full max-w-xl h-auto select-none">
          {LAYERS.map((layer, index) => {
            const isSelected = layer.id === activeId;
            const yBase = 26 + index * 34 + (isSelected ? -3 : 0);
            return (
              <g
                key={layer.id}
                onClick={() => setActiveId(layer.id)}
                className="cursor-pointer transition-all duration-300"
              >
                {/* Axonometric isometric slab */}
                <polygon
                  points={`80,${yBase + 18} 200,${yBase} 320,${yBase + 18} 200,${yBase + 36}`}
                  fill={layer.fill}
                  fillOpacity={isSelected ? 1 : 0.78}
                  stroke={isSelected ? '#182820' : '#242424'}
                  strokeWidth={isSelected ? 2 : 0.8}
                />
                {/* Side thickness */}
                <polygon
                  points={`80,${yBase + 18} 200,${yBase + 36} 200,${yBase + 43} 80,${yBase + 25}`}
                  fill={layer.fill}
                  fillOpacity={0.62}
                  stroke="#242424"
                  strokeWidth={0.6}
                />
                <polygon
                  points={`200,${yBase + 36} 320,${yBase + 18} 320,${yBase + 25} 200,${yBase + 43}`}
                  fill={layer.fill}
                  fillOpacity={0.45}
                  stroke="#242424"
                  strokeWidth={0.6}
                />

                {/* Hotspot Callout Line & Number */}
                <line
                  x1={322}
                  y1={yBase + 20}
                  x2={346}
                  y2={yBase + 20}
                  stroke={isSelected ? '#182820' : '#C1AD91'}
                  strokeWidth={isSelected ? 1.5 : 1}
                />
                <circle
                  cx={356}
                  cy={yBase + 20}
                  r={10}
                  fill={isSelected ? '#182820' : '#F5F3EE'}
                  stroke="#182820"
                  strokeWidth="1"
                />
                <text
                  x={356}
                  y={yBase + 23.5}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="600"
                  fill={isSelected ? '#F5F3EE' : '#182820'}
                >
                  {layer.number}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Layer Selector & Technical Narrative */}
      <div className="lg:col-span-5 space-y-6">
        <div className="grid grid-cols-2 gap-2">
          {LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => setActiveId(layer.id)}
              className={`text-left px-3.5 py-2.5 border text-xs transition-colors flex items-center gap-2 ${
                layer.id === activeId
                  ? 'bg-forest text-ivory border-forest'
                  : 'bg-ivory/60 text-charcoal border-charcoal/15 hover:border-oak'
              }`}
            >
              <span className="text-[10px] text-oak font-mono">{layer.number}</span>
              <span className="truncate font-medium">{layer.name}</span>
            </button>
          ))}
        </div>

        <div className="p-6 bg-ivory border-l-2 border-oak">
          <div className="text-[10px] uppercase tracking-[0.2em] text-oak mb-1">
            Layer {activeLayer.number} · Conceptual System
          </div>
          <h3 className="font-heading text-xl font-medium text-forest mb-1">
            {activeLayer.name}
          </h3>
          <div className="text-xs font-medium text-charcoal/70 mb-4">{activeLayer.system}</div>
          <p className="text-sm leading-relaxed text-charcoal/85">{activeLayer.description}</p>
          <p className="text-[11px] text-charcoal/55 mt-5 pt-4 border-t border-charcoal/10">
            Note: Material assemblies shown illustrate modular construction concepts. Final structural specifications are confirmed per project following business sign-off and local building regulation engineering.
          </p>
        </div>
      </div>
    </div>
  );
};
