// landmarks/index.js: the registry of hand-built landmarks. One builder file per landmark, keyed here by the id of
// the map building it replaces (OSM "w<way id>" / "r<relation id>", or "s<n>" in the offline sample). The extruded
// building with that id is skipped (buildings.js), its footprint still blocks the player, and the builder's merged
// mesh stands in its place. See README.md in this folder for the workflow and the budget.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { palette, paint, solidMaterial } from '../look.js';
import { well, wilson } from './quad.js';
import { planetarium, tower } from './morehead.js';
import { dome, kenan } from './sports.js';

import { woollen,rams } from './gyms.js';
import { davieLandmarks } from './davie.js';
import { downtown, franklinLandmarks } from './downtown.js';
import { northHousingLandmarks } from './northHousing.js';
import { cameronLandmarks } from './cameron.js';
import { scienceLandmarks } from './sciences.js';
import { southCampusLandmarks } from './southCampus.js';
import { dormLandmarks } from './dorms.js';
import { medicalLandmarks } from './medical.js';
import { greekLandmarks } from './greek.js';
import { athleticsAnnexLandmarks } from './athleticsAnnex.js';
import { healthLandmarks } from './health.js';
import { villagesLandmarks } from './villages.js';
import { athleticsLandmarks, athleticsFields } from './athletics.js';
import { chase } from './chase.js';
import { south } from './south.js';
import { davis, lenoir } from './pit.js';
import { mccorkle, mccorkleLandmarks } from './mccorkle.js';
import { polkTerrace } from './polkTerrace.js';
import { polkLandmarks } from './polk.js';
import { historicLandmarks } from './historic.js';
import { artsLandmarks } from './arts.js';
import { academicLandmarks } from './academic.js';
import { researchLandmarks } from './research.js';
import { deckLandmarks } from './decks.js';
import { chapelLandmarks } from './chapels.js';
import { chapterLandmarks } from './chapters.js';
import { localShopLandmarks } from './localShops.js';
import { westEndLandmarks } from './westEnd.js';
import { healthAnnexLandmarks } from './healthAnnex.js';
import { pitFronts } from './pitFronts.js';

import {courtyardLandmarks} from './courtyard.js';

export const LANDMARKS = {
  ...courtyardLandmarks,
  ...mccorkleLandmarks,
  ...franklinLandmarks,
  ...davieLandmarks,
  ...polkLandmarks,
  ...historicLandmarks,
  ...artsLandmarks,
  ...academicLandmarks,
  ...researchLandmarks,
  ...deckLandmarks,
  ...chapelLandmarks,
  ...chapterLandmarks,
  ...pitFronts,
  ...localShopLandmarks,
  ...westEndLandmarks,
  ...healthAnnexLandmarks,
  ...dormLandmarks,
  ...villagesLandmarks,
  ...medicalLandmarks,
  ...greekLandmarks,
  ...healthLandmarks,
  ...athleticsAnnexLandmarks,
  ...northHousingLandmarks,
  ...cameronLandmarks,
  ...scienceLandmarks,
  ...southCampusLandmarks,
  ...athleticsLandmarks,
  w157963563:chase,
  w36570363:woollen, w157963564:rams,
  w44342886: south, w44343213: davis, w44343534: lenoir,
  w44342795: well, w30677827: wilson, w44341651: planetarium, w44341889: tower,
  w44345694: dome, w187098628: kenan, w130520287: () => new THREE.Group(), w44342348: () => new THREE.Group(), // parts of Kenan
  r9599569: () => new THREE.Group(), // walkable parking deck beside Hooker Fields
  w303665264: () => new THREE.Group(), // the Connor connector is part of Winston
  w44343498: () => new THREE.Group(), // shed is part of the cemetery grounds
  w44341899: () => new THREE.Group(), // roofless enclosure behind the Forest Theatre stage
};

export function buildLandmarks(records, heightAt, field) {
  const material = solidMaterial(), group = new THREE.Group(), built = [], flights=[];
  for (const rec of records) {
    const build = LANDMARKS[rec.id];
    if (!build) continue;
    try {
      // These buildings supply their own stairs. Sample the ground below the steps
      // to avoid counting the climb twice when setting the threshold height.
      const foundation=['w30756092','w44342131','w30677827','w44341651'].includes(rec.id)?field.baseHeight:heightAt;
      const flight=(...args)=>flights.push([rec.id,...args]);
      const obj = build({ THREE, building: rec, heightAt: foundation, palette, paint, mergeGeometries, material, flight });
      obj.name = `landmark:${rec.id}`;
      group.add(obj);
      built.push(rec.id);
    } catch (e) { console.warn(`landmark ${rec.id} failed to build:`, e); } // a silent failure is easy to miss: check toolkit.info.landmarks
  }
  group.add(mccorkle(records,field.baseHeight),polkTerrace(heightAt),downtown(records,heightAt),athleticsFields(records,heightAt,field.core||field));
  for(const args of flights)field.addFlight(...args);
  let triangles = 0, drawCalls = 0;
  group.traverse(o => { if (o.isMesh) { drawCalls++; const g = o.geometry; triangles += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  return { group, stats: { landmarks: built, flights:flights.length, drawCalls, triangles } };
}
