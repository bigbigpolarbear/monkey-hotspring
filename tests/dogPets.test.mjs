import test from 'node:test';
import assert from 'node:assert/strict';
import { DOG_PETS, CASPER, starterPetPatch } from '../game/dogPets.js';
import { estimateOneDay, buildPendingPassiveIncome } from '../game/petEconomy.js';
test('20 unique dog breeds plus separate Maltese welcome pet', () => {
 assert.equal(DOG_PETS.length,20); assert.equal(new Set(DOG_PETS.map(p=>p.id)).size,20);
 assert.equal(new Set(DOG_PETS.map(p=>p.breed)).size,20);
 assert.ok(DOG_PETS.every(p=>p.packId==='dogs' && p.daily>0));
 assert.equal(CASPER.breed,'Maltese'); assert.equal(CASPER.daily,1);
});
test('welcome unlock is idempotent and preserves existing pets and points', () => {
 const first=starterPetPatch({ownedPets:[],points:30},100);
 assert.equal(first.pet,'casper'); assert.deepEqual(first.ownedPets,['casper']); assert.equal(first.points,undefined);
 assert.equal(starterPetPatch(first,200),null);
 const existing=starterPetPatch({ownedPets:['fish','casper'],pet:'fish'},100);
 assert.deepEqual(existing.ownedPets,['fish','casper']); assert.equal(existing.pet,undefined);
});
test('Casper earns exactly one daily point at every care level, without pre-unlock backpay', () => {
 for(const care of [0,40,80,100]) assert.equal(estimateOneDay({ownedPets:['casper'],petCare:{hunger:care,happiness:care}}).total,1);
 const student={ownedPets:['casper'],starterPetUnlockedAt:new Date('2026-12-17T12:00:00').getTime(),dailyEconomy:{lastPassiveCollectionDate:'2026-12-01'}};
 assert.equal(buildPendingPassiveIncome(student,'2026-12-17').total,1);
 assert.equal(buildPendingPassiveIncome({...student,dailyEconomy:{lastPassiveCollectionDate:'2026-12-17'}},'2026-12-17').total,0);
});
