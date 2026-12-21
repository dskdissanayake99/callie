import { STATUS_KEYS } from './constants';
import type { AgentRecord } from './types';

const INITIAL_DEMO_AGENTS: AgentRecord[] = [
  { agentId: 'AG-101', name: 'Amaya Perera', callCount: 142, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-102', name: 'Kasun Jayawardena', callCount: 136, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-103', name: 'Nethmi Fernando', callCount: 131, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-104', name: 'Dilan Wijesinghe', callCount: 128, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-105', name: 'Sithumi Silva', callCount: 124, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-106', name: 'Ravindu Bandara', callCount: 119, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-107', name: 'Tharushi De Silva', callCount: 116, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-108', name: 'Kavinda Senanayake', callCount: 113, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-109', name: 'Dilani Rajapaksa', callCount: 109, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-110', name: 'Shehan Wickramasinghe', callCount: 107, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-111', name: 'Isuri Gunawardena', callCount: 104, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-112', name: 'Malith Herath', callCount: 102, status: STATUS_KEYS.SHORT_LEAVE },
  { agentId: 'AG-113', name: 'Oshadi Ranasinghe', callCount: 101, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-114', name: 'Chamath Karunaratne', callCount: 99, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-115', name: 'Hashini Dissanayake', callCount: 98, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-116', name: 'Pasindu Gunasekara', callCount: 96, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-117', name: 'Anuththara Samaraweera', callCount: 95, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-118', name: 'Janith Amarasinghe', callCount: 92, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-119', name: 'Dinithi Ekanayake', callCount: 90, status: STATUS_KEYS.HALF_DAY },
  { agentId: 'AG-120', name: 'Supun Liyanage', callCount: 89, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-121', name: 'Vihangi Jayasinghe', callCount: 87, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-122', name: 'Thilina Mendis', callCount: 85, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-123', name: 'Sachini Ratnayake', callCount: 84, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-124', name: 'Nipun Abeysekera', callCount: 81, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-125', name: 'Piumi Dharmasena', callCount: 79, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-126', name: 'Lahiru Peiris', callCount: 77, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-127', name: 'Sewwandi Rodrigo', callCount: 74, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-128', name: 'Ashan Fonseka', callCount: 72, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-129', name: 'Madhavi Cooray', callCount: 70, status: STATUS_KEYS.SHORT_LEAVE },
  { agentId: 'AG-130', name: 'Gayan Gamage', callCount: 68, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-131', name: 'Hiruni Pathirana', callCount: 66, status: STATUS_KEYS.HALF_DAY },
  { agentId: 'AG-132', name: 'Chathura Nanayakkara', callCount: 64, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-133', name: 'Upeksha Wijeratne', callCount: 61, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-134', name: 'Nuwan Madushanka', callCount: 58, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-135', name: 'Shalini Alwis', callCount: 56, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-136', name: 'Sahan Jayaweera', callCount: 53, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-137', name: 'Kaveesha Premaratne', callCount: 50, status: STATUS_KEYS.HALF_DAY },
  { agentId: 'AG-138', name: 'Roshan Kumara', callCount: 47, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-139', name: 'Deshani Gunathilaka', callCount: 44, status: STATUS_KEYS.SHORT_LEAVE },
  { agentId: 'AG-140', name: 'Imesha Weerasinghe', callCount: 41, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-141', name: 'Danushka Seneviratne', callCount: 38, status: STATUS_KEYS.DAY_4PM },
  { agentId: 'AG-142', name: 'Manisha De Mel', callCount: 34, status: STATUS_KEYS.HALF_DAY },
  { agentId: 'AG-143', name: 'Rukshan Peries', callCount: 29, status: STATUS_KEYS.NIGHT_SHIFT },
  { agentId: 'AG-144', name: 'Pramodi Wanniarachchi', callCount: 22, status: STATUS_KEYS.SHORT_LEAVE },
  { agentId: 'AG-145', name: 'Yohan Fernando', callCount: 16, status: STATUS_KEYS.MISSING },
  { agentId: 'AG-146', name: 'Nadeesha Wickrama', callCount: 0, status: STATUS_KEYS.FULL_LEAVE },
  { agentId: 'AG-147', name: 'Bhanuka Rajakaruna', callCount: 0, status: STATUS_KEYS.FULL_LEAVE },
  { agentId: 'AG-148', name: 'Devmini Kodikara', callCount: 0, status: STATUS_KEYS.NOT_LOGGED_IN },
  { agentId: 'AG-149', name: 'Eranga Jayakody', callCount: 0, status: STATUS_KEYS.NOT_LOGGED_IN },
  { agentId: 'AG-150', name: 'Sanduni Weerakoon', callCount: 0, status: STATUS_KEYS.MISSING },
];

export function createInitialDemoAgents(): AgentRecord[] {
  return INITIAL_DEMO_AGENTS.map((agent) => ({ ...agent }));
}

export function advanceDemoAgents(currentAgents: AgentRecord[]): AgentRecord[] {
  const activeStatuses = new Set<string>([
    STATUS_KEYS.DAY_4PM,
    STATUS_KEYS.NIGHT_SHIFT,
    STATUS_KEYS.HALF_DAY,
  ]);

  return currentAgents.map((agent) => {
    if (!activeStatuses.has(agent.status)) {
      return { ...agent };
    }

    const isNightOfficer = agent.status === STATUS_KEYS.NIGHT_SHIFT;
    const roll = Math.random();
    let increment = 0;

    if (roll > 0.86) {
      increment = isNightOfficer ? 5 : 4;
    } else if (roll > 0.65) {
      increment = 3;
    } else if (roll > 0.42) {
      increment = 2;
    } else if (roll > (isNightOfficer ? 0.18 : 0.28)) {
      increment = 1;
    }

    return {
      ...agent,
      callCount: agent.callCount + increment,
    };
  });
}
