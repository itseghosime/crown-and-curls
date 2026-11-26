import braids from '../../images/editorial-braids.webp';
import wigs from '../../images/editorial-wigs.webp';
import natural from '../../images/editorial-natural.webp';
import updo from '../../images/editorial-finish.webp';
import wash from '../../images/wash-and-set.webp';
import frenchCurls from '../../images/french-curl-braids.webp';
import glueless from '../../images/glueless-wig-installation.webp';
import twists from '../../images/twists-and-crochet.webp';
import locs from '../../images/locs.webp';
import weaves from '../../images/weaves-and-extensions.webp';
import highlights from '../../images/cuts-colour-and-relaxers.webp';
import beads from '../../images/children.webp';
import bridal from '../../images/bridal-and-occasion.webp';
import boho from '../../images/boho-braids.webp';
import waves from '../../images/curls-and-waves.webp';
import rollers from '../../images/roller-set.webp';
import rods from '../../images/rod-set.webp';
import silk from '../../images/silk-press.webp';
import crochet from '../../images/crochet-curls.webp';
import passion from '../../images/passion-twists.webp';
import closure from '../../images/closure-wig-installation.webp';
import fullLace from '../../images/full-lace-wig-installation.webp';
import wigDetail from '../../images/wig-customisation.webp';
import wigStyling from '../../images/wig-styling.webp';
import frontal from '../../images/frontal-sew-in.webp';
import photoBoxBraids from '../../images/box-braids.webp';
import photoGhanaBraids from '../../images/ghana-braids.webp';
import photoStitchBraids from '../../images/stitch-braids.webp';
import photoFeedInCornrows from '../../images/feed-in-cornrows.webp';
import photoFulaniBraids from '../../images/fulani-braids.webp';
import photoLemonadeBraids from '../../images/lemonade-braids.webp';
import photoBraidedPonytail from '../../images/braided-ponytail.webp';
import photoWigRemoval from '../../images/wig-removal.webp';
import photoWigWashAndRevamp from '../../images/wig-wash-and-revamp.webp';
import photoWashAndDetangle from '../../images/wash-and-detangle.webp';
import photoDeepConditioning from '../../images/deep-conditioning.webp';
import photoSteamTreatment from '../../images/steam-treatment.webp';
import photoScalpCleansing from '../../images/scalp-cleansing.webp';
import photoBraidOut from '../../images/braid-out.webp';
import photoNaturalHairUpdo from '../../images/natural-hair-updo.webp';
import photoTwoStrandTwists from '../../images/two-strand-twists.webp';
import photoSenegaleseTwists from '../../images/senegalese-twists.webp';
import photoMarleyTwists from '../../images/marley-twists.webp';
import photoFlatTwists from '../../images/flat-twists.webp';
import photoStarterLocs from '../../images/starter-locs.webp';
import photoLocRetwist from '../../images/loc-retwist.webp';
import photoInterlocking from '../../images/interlocking.webp';
import photoFauxLocs from '../../images/faux-locs.webp';
import photoButterflyLocs from '../../images/butterfly-locs.webp';
import photoClosureSewIn from '../../images/closure-sew-in.webp';
import photoQuickWeave from '../../images/quick-weave.webp';
import photoPonytailExtensions from '../../images/ponytail-extensions.webp';
import photoClipInStyling from '../../images/clip-in-styling.webp';
import photoExtensionRemoval from '../../images/extension-removal.webp';
import photoBlowDry from '../../images/blow-dry.webp';
import photoBlowout from '../../images/blowout.webp';
import photoTrim from '../../images/trim.webp';
import photoShapeUp from '../../images/shape-up.webp';
import photoBobCut from '../../images/bob-cut.webp';
import photoPixieCut from '../../images/pixie-cut.webp';
import photoSingleProcessColour from '../../images/single-process-colour.webp';
import photoColourConsultation from '../../images/colour-consultation.webp';
import photoRelaxerApplication from '../../images/relaxer-application.webp';
import photoRelaxerTouchUp from '../../images/relaxer-touch-up.webp';
import photoSchoolCornrows from '../../images/school-cornrows.webp';
import photoChildrenSTwists from '../../images/children-s-twists.webp';
import photoChildrenSBraids from '../../images/children-s-braids.webp';
import photoChildrenSWashAndDetangle from '../../images/children-s-wash-and-detangle.webp';
import photoBridalTrial from '../../images/bridal-trial.webp';
import photoBridalUpdo from '../../images/bridal-updo.webp';
import photoSculptedPonytail from '../../images/sculpted-ponytail.webp';
import photoBridesmaidStyling from '../../images/bridesmaid-styling.webp';
import photoEventWigStyling from '../../images/event-wig-styling.webp';

type Artwork = { src: string; alt: string; caption?: string };
type Service = { name: string; slug: string; duration?: string; note?: string; image?: Artwork };
type Category = { name: string; slug: string; image?: Artwork; services: Service[] };

const braidImage = { src: braids, alt: 'Three-quarter rear view of small knotless braids with square parts and tapered ends' };
const wigImage = { src: wigs, alt: 'Finished wavy lace-front bob with a centre part' };
const naturalImage = { src: natural, alt: 'Finished natural twist-out with defined coils' };
const updoImage = { src: updo, alt: 'Finished cornrows all gathered into a braided bun' };
const frenchCurlImage = { src: frenchCurls, alt: 'Waist-length knotless braids that open into glossy French curls' };
const gluelessImage = { src: glueless, alt: 'A centre-parted glueless wig with a natural hairline and long face-framing layers' };
const washImage = { src: wash, alt: 'Soft chin-length set curls with a deep side part' };
const twistsImage = { src: twists, alt: 'Mid-length passion twists with soft curled ends' };
const locsImage = { src: locs, alt: 'Shoulder-length locs gathered into a half-up style' };
const weavesImage = { src: weaves, alt: 'Straight leave-out sew-in with a natural centre part' };
const highlightsImage = { src: highlights, alt: 'Short tapered cut with honey highlights' };
const beadsImage = { src: beads, alt: 'Finished school-friendly cornrows with beads, modelled by an adult' };
const bridalImage = { src: bridal, alt: 'Sleek low bun with a delicate pearl pin' };
const bohoImage = { src: boho, alt: 'Knotless boho braids with loose curls along each braid' };
const wavesImage = { src: waves, alt: 'Shoulder-length brushed curls with volume and a side part' };
const rollersImage = { src: rollers, alt: 'Rounded roller-set curls with lift at the crown' };
const rodsImage = { src: rods, alt: 'A rounded natural-hair rod set with springy spiral curls' };
const silkImage = { src: silk, alt: 'A straight natural-hair silk press with softly bevelled ends' };
const crochetImage = { src: crochet, alt: 'Shoulder-length crochet ringlets with a natural-looking part' };
const passionImage = { src: passion, alt: 'Mid-back passion twists with loose curled ends' };
const closureImage = { src: closure, alt: 'A body-wave closure wig with a natural centre part' };
const fullLaceImage = { src: fullLace, alt: 'A high ponytail showing the full-lace wig’s temple and nape hairline' };
const wigStylingImage = { src: wigStyling, alt: 'A wig styled into glossy Hollywood waves with a deep side part' };
const frontalImage = { src: frontal, alt: 'A sleek lace-frontal sew-in with a centre part and lightly laid edges' };
const wigDetailImage = {
  src: wigDetail,
  alt: 'Close detail of a plucked black lace-wig hairline with bleached knots',
  caption: 'Hairline detail · AI-generated imagery'
};

function service(name: string, details: Omit<Partial<Service>, 'name'> = {}): Service {
  return {
    name,
    slug: name
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    ...details
  };
}

export const categories: Category[] = [
  {
    name: 'Braids & cornrows',
    slug: 'braids',
    image: braidImage,
    services: [
      service('Knotless braids', {
        image: braidImage,
        duration: 'Typically 4–6 hours',
        note: 'Tell us your preferred braid size and length, and ask whether to bring extensions.'
      }),
      service('French curl braids', {
        image: frenchCurlImage,
        note: 'Tell us how long you want the braided section and how full the curls should be. Bring a reference if you have one.'
      }),
      service('Box braids', {
        image: {
          src: photoBoxBraids,
          alt: 'Rear three-quarter view of medium box braids showing square parts, anchored roots and tapered tips'
        }
      }),
      service('Boho braids', { image: bohoImage }),
      service('Ghana braids', {
        image: { src: photoGhanaBraids, alt: 'Curved Ghana cornrows starting fine at the hairline and flowing into long tapered braids' }
      }),
      service('Stitch braids', {
        image: { src: photoStitchBraids, alt: 'Rear view of seven straight-back stitch braids with fine crosswise parting and sealed ends' }
      }),
      service('Feed-in cornrows', {
        image: { src: photoFeedInCornrows, alt: 'Five thick straight-back feed-in cornrows with fine starts and tapered ends' }
      }),
      service('Fulani braids', {
        image: {
          src: photoFulaniBraids,
          alt: 'Fulani braids with a centre cornrow, gold cuffs and wooden beads on the face-framing braids'
        }
      }),
      service('Lemonade braids', {
        image: { src: photoLemonadeBraids, alt: 'Side-swept Lemonade cornrows falling together over one shoulder' }
      }),
      service('Braided ponytail', {
        image: { src: photoBraidedPonytail, alt: 'High braided ponytail with the base wrapped in a braid and the full ends visible' }
      }),
      service('Braided updo', { image: updoImage, note: 'Share your reference and tell us where you would like the bun to sit.' })
    ]
  },
  {
    name: 'Wigs & installations',
    slug: 'wigs',
    image: wigImage,
    services: [
      service('Lace-front wig installation', {
        image: wigImage,
        note: 'Tell us if you are bringing a unit and whether you would like it customised or styled.'
      }),
      service('Closure wig installation', { image: closureImage }),
      service('Full-lace wig installation', { image: fullLaceImage }),
      service('Glueless wig installation', {
        image: gluelessImage,
        note: 'Tell us which unit you are bringing and how you would like it parted and styled.'
      }),
      service('Wig customisation', { image: wigDetailImage }),
      service('Wig styling', { image: wigStylingImage }),
      service('Wig removal', {
        image: {
          src: photoWigRemoval,
          alt: 'A stylist gently lifts the lace at a client’s temple to reveal the flat cornrows beneath',
          caption: 'In the chair · AI-generated imagery'
        }
      }),
      service('Wig wash & revamp', {
        image: {
          src: photoWigWashAndRevamp,
          alt: 'Deep-wave wig on a blank canvas styling block after a wash and revamp',
          caption: 'Detail · AI-generated imagery'
        }
      })
    ]
  },
  {
    name: 'Natural hair & treatments',
    slug: 'natural-hair',
    image: naturalImage,
    services: [
      service('Twist-out', { image: naturalImage, note: 'Tell us how your hair is currently styled and the finish you would like.' }),
      service('Wash & detangle', {
        image: {
          src: photoWashAndDetangle,
          alt: 'A stylist supports a damp section of natural hair and combs out the ends at the basin',
          caption: 'In the chair · AI-generated imagery'
        }
      }),
      service('Deep conditioning', {
        image: {
          src: photoDeepConditioning,
          alt: 'Gloved stylist hands smooth conditioner over a clipped section of natural coils',
          caption: 'In the chair · AI-generated imagery'
        }
      }),
      service('Steam treatment', {
        image: {
          src: photoSteamTreatment,
          alt: 'A client sits beneath a salon hair steamer in a clear processing cap',
          caption: 'In the chair · AI-generated imagery'
        }
      }),
      service('Scalp cleansing', {
        image: {
          src: photoScalpCleansing,
          alt: 'Applicator tip placing scalp treatment along a clean part between sections of natural hair',
          caption: 'Detail · AI-generated imagery'
        }
      }),
      service('Braid-out', { image: { src: photoBraidOut, alt: 'Finished shoulder-length braid-out with soft crimped waves' } }),
      service('Natural-hair updo', { image: { src: photoNaturalHairUpdo, alt: 'A large rounded high puff with smoothly gathered edges' } })
    ]
  },
  {
    name: 'Twists & crochet',
    slug: 'twists-and-crochet',
    image: twistsImage,
    services: [
      service('Two-strand twists', {
        image: { src: photoTwoStrandTwists, alt: 'Shoulder-length natural two-strand twists with even parts and softly textured ends' }
      }),
      service('Senegalese twists', {
        image: { src: photoSenegaleseTwists, alt: 'Long, sleek Senegalese rope twists with neat square parts and even tapered ends' }
      }),
      service('Passion twists', { image: passionImage }),
      service('Marley twists', {
        image: { src: photoMarleyTwists, alt: 'Shoulder-length chunky Marley twists with a coarse matte texture' }
      }),
      service('Flat twists', { image: { src: photoFlatTwists, alt: 'Flat twists following the scalp into soft curls at the nape' } }),
      service('Crochet braids', { image: crochetImage })
    ]
  },
  {
    name: 'Locs',
    slug: 'locs',
    image: locsImage,
    services: [
      service('Starter locs', { image: { src: photoStarterLocs, alt: 'Short starter locs with even parts and naturally coiled ends' } }),
      service('Loc retwist', {
        image: {
          src: photoLocRetwist,
          alt: 'Rear detail of freshly retwisted loc roots with clips holding adjacent sections',
          caption: 'Detail · AI-generated imagery'
        },
        note: 'Tell us when your locs were last maintained and if you would like styling as well.'
      }),
      service('Interlocking', {
        image: {
          src: photoInterlocking,
          alt: 'A stylist holds a mature loc to show its interlocked root and square parting',
          caption: 'Detail · AI-generated imagery'
        }
      }),
      service('Loc styling', { image: locsImage }),
      service('Faux locs', { image: { src: photoFauxLocs, alt: 'Long, smooth wrapped faux locs with sealed ends fully visible' } }),
      service('Butterfly locs', {
        image: { src: photoButterflyLocs, alt: 'Shoulder-length butterfly locs with a softly distressed looped texture' }
      })
    ]
  },
  {
    name: 'Weaves & extensions',
    slug: 'weaves-and-extensions',
    image: weavesImage,
    services: [
      service('Leave-out sew-in', { image: weavesImage }),
      service('Closure sew-in', { image: { src: photoClosureSewIn, alt: 'A body-wave closure sew-in with a smooth natural side part' } }),
      service('Frontal sew-in', { image: frontalImage }),
      service('Quick weave', { image: { src: photoQuickWeave, alt: 'Short glossy quick-weave bob with a soft side-swept fringe' } }),
      service('Ponytail extensions', {
        image: { src: photoPonytailExtensions, alt: 'Straight high ponytail extension in profile with a smooth wrapped base' }
      }),
      service('Clip-in styling', { image: { src: photoClipInStyling, alt: 'Full softly defined curls blended with clip-in extensions' } }),
      service('Extension removal', {
        image: {
          src: photoExtensionRemoval,
          alt: 'A stylist lifts the sew-in weft and snips the thread to reveal the cornrows underneath',
          caption: 'In the chair · AI-generated imagery'
        }
      })
    ]
  },
  {
    name: 'Wash, sets & heat styling',
    slug: 'wash-and-styling',
    image: washImage,
    services: [
      service('Wash & set', {
        image: washImage,
        duration: 'About 1 hour',
        note: 'Let us know how your hair is currently styled so we can advise you before your visit.'
      }),
      service('Blow-dry', {
        image: { src: photoBlowDry, alt: 'Natural hair stretched into a full shoulder-length blow-dry with soft matte texture' }
      }),
      service('Blowout', { image: { src: photoBlowout, alt: 'Shoulder-length blowout with a lifted crown and smooth underturned ends' } }),
      service('Silk press', { image: silkImage }),
      service('Roller set', { image: rollersImage }),
      service('Rod set', { image: rodsImage }),
      service('Curls & waves', { image: wavesImage })
    ]
  },
  {
    name: 'Cuts, colour & relaxers',
    slug: 'cuts-colour-and-relaxers',
    image: highlightsImage,
    services: [
      service('Trim', {
        image: {
          src: photoTrim,
          alt: 'Stylist shears trimming the ends of one stretched section of natural hair',
          caption: 'In the chair · AI-generated imagery'
        }
      }),
      service('Shape-up', {
        image: { src: photoShapeUp, alt: 'Profile of a short tapered natural cut with a crisp line-up around the temple' }
      }),
      service('Bob cut', { image: { src: photoBobCut, alt: 'Chin-length blunt bob with silky straight ends and a centre part' } }),
      service('Pixie cut', { image: { src: photoPixieCut, alt: 'Short sculpted pixie with swept volume and closely tapered sides' } }),
      service('Single-process colour', {
        image: { src: photoSingleProcessColour, alt: 'Shoulder-length curls in one rich copper-auburn shade' }
      }),
      service('Highlights', { image: highlightsImage }),
      service('Colour consultation', {
        image: {
          src: photoColourConsultation,
          alt: 'A stylist and client compare colour swatches together in the salon mirror',
          caption: 'In the chair · AI-generated imagery'
        }
      }),
      service('Relaxer application', {
        image: {
          src: photoRelaxerApplication,
          alt: 'A gloved stylist applies cream along one clean section of new growth with a tint brush',
          caption: 'In the chair · AI-generated imagery'
        }
      }),
      service('Relaxer touch-up', {
        image: { src: photoRelaxerTouchUp, alt: 'Shoulder-length relaxed hair with soft movement and smooth ends' }
      })
    ]
  },
  {
    name: 'Children’s styling',
    slug: 'children',
    image: beadsImage,
    services: [
      service('School cornrows', {
        image: {
          src: photoSchoolCornrows,
          alt: 'Straight-back school cornrows with clear bobbles on a canvas styling mannequin',
          caption: 'Detail · AI-generated imagery'
        }
      }),
      service('Children’s twists', {
        image: {
          src: photoChildrenSTwists,
          alt: 'Short twists with colourful bobbles on a canvas styling mannequin',
          caption: 'Detail · AI-generated imagery'
        }
      }),
      service('Children’s braids', {
        image: {
          src: photoChildrenSBraids,
          alt: 'Short knotless braids with pastel beads on a canvas styling mannequin',
          caption: 'Detail · AI-generated imagery'
        }
      }),
      service('Braids with beads', { image: beadsImage }),
      service('Children’s wash & detangle', {
        image: {
          src: photoChildrenSWashAndDetangle,
          alt: 'Stylist hands detangling damp coils over a salon basin with a wide-tooth comb',
          caption: 'Detail · AI-generated imagery'
        }
      })
    ]
  },
  {
    name: 'Bridal & occasion styling',
    slug: 'bridal-and-occasion',
    image: bridalImage,
    services: [
      service('Bridal trial', {
        image: {
          src: photoBridalTrial,
          alt: 'A stylist pins a trial veil over a bridal updo in the brass mirror',
          caption: 'In the chair · AI-generated imagery'
        }
      }),
      service('Bridal updo', { image: { src: photoBridalUpdo, alt: 'Low twisted bridal chignon with soft tendrils and a pearl comb' } }),
      service('Sleek bun', { image: bridalImage }),
      service('Sculpted ponytail', {
        image: { src: photoSculptedPonytail, alt: 'Profile of a high sculpted ponytail with glossy S-waves and a wrapped base' }
      }),
      service('Bridesmaid styling', {
        image: { src: photoBridesmaidStyling, alt: 'Half-up shoulder-length curls with a small floral pin' }
      }),
      service('Event wig styling', {
        image: { src: photoEventWigStyling, alt: 'Event wig styled into close-set vintage finger waves with a deep side part' }
      })
    ]
  }
];
