import type { ProjectManifest } from '~/platform/types'

/**
 * Project manifest for Rumah 1001 — a flood-elevated (+30 cm) 3-story
 * Indonesian tropical-modern all-electric hybrid solar residence (1,056 m² lot /
 * 599 m² total built area) with public front street, automated sliding &
 * motorbike gates, through-the-wall parcel drop box, 3-car EV-ready carport
 * (BYD Sealion 7), teak coffee gazebo, separated guest & family rooms, 4
 * en-suite bedrooms on L2, L3 office/gym/storage/toilet + rooftop garden,
 * 11.0 kWp solar + 25.6 kWh battery + PLN 7,700 VA, 5,100 L water storage,
 * badminton court, and koi pond.
 */
export const rumah1001Meta: ProjectManifest = {
  slug: 'rumah-1001',
  title: 'Rumah 1001',
  summary:
    'Monsoon- and 50 cm flood-ready 3-story Indonesian tropical-modern hybrid solar residence (1,056 m² +30 cm elevated lot / 599 m² built area) featuring a public front street, automated sliding & motorbike gates, through-the-wall parcel drop box, full-length EV-ready 3-car & 4-motorbike carport (BYD Sealion 7 + 7,700 VA EV Home Charging), teak coffee gazebo, separated guest & family rooms, operable modern windows & curtains, backyard BWF badminton court, minimalist koi pond, covered walkway to Staff & Battery/UPS pavilions, L3 toilet & rooftop garden, 11.0 kWp solar (PLN 7,700 VA), 5,100 L water storage, and 10-zone inverter AC.',
  category: 'architecture',
  engine: 'three.js',
  status: 'featured',
  tags: [
    'rumah-1001',
    'indonesia',
    'tropical-modern',
    '3-story',
    'solar-hybrid',
    'ev-charging',
    'house',
  ],
  featured: true,
  createdAt: '2026-12-27',
  accent: 'emerald',
  uses: [
    '~/kits/three (ThreeStage, createStudioLighting, createArchitecturalMaterials, createArchitecturalGround)',
    '~/projects/modern-pavilion/exports (createArchitecturalSlab)',
    '~/kits/ui (StageShell, ControlSection, SegmentedControl, ToggleControl)',
  ],
  reusableExports: [
    {
      symbol: 'createRosterWall',
      importPath: '~/projects/rumah-1001/exports',
      description:
        'Perforated Indonesian breeze-block (roster) privacy and cross-ventilation screen.',
    },
    {
      symbol: 'createSolarPanelArray',
      importPath: '~/projects/rumah-1001/exports',
      description:
        'Angled rooftop photovoltaic solar panel rack with aluminum framing and cell grid.',
    },
    {
      symbol: 'createCeilingFan',
      importPath: '~/projects/rumah-1001/exports',
      description:
        'Animated overhead tropical ceiling fan assembly for semi-outdoor terraces.',
    },
    {
      symbol: 'createStylizedCar',
      importPath: '~/projects/rumah-1001/exports',
      description:
        'Low-poly architectural scale car model for residential carport studies.',
    },
    {
      symbol: 'createBydSealion7',
      importPath: '~/projects/rumah-1001/exports',
      description:
        'Sculpted BYD Sealion 7 fastback coupe-SUV architectural scale model with panoramic glass roof and Double-U LED DRLs.',
    },
    {
      symbol: 'createStylizedMotorbike',
      importPath: '~/projects/rumah-1001/exports',
      description:
        'Low-poly architectural scale scooter/motorbike model for residential parking bays.',
    },
  ],
  capabilities: {
    supportsPresets: true,
  },
}
