export const DISTRICTS = [
  'Balaka', 'Blantyre', 'Chikwawa', 'Chiradzulu', 'Chitipa', 'Dedza', 'Dowa', 'Karonga', 'Kasungu', 'Likoma',
  'Lilongwe', 'Machinga', 'Mangochi', 'Mchinji', 'Mulanje', 'Mwanza', 'Mzimba', 'Neno', 'Nkhata Bay', 'Nkhotakota',
  'Nsanje', 'Ntcheu', 'Ntchisi', 'Phalombe', 'Rumphi', 'Salima', 'Thyolo', 'Zomba',
];

export type Registration = {
  id?: string; fullName: string; sex: string; currentDistrict: string; dateOfBirth: string; contactNumber: string;
  currentVillage: string; nearestLandmark: string; homeCell: string; homeDistrict: string; homeVillage: string;
  nextOfKinName: string; nextOfKinPhone: string; lastSubmitted?: string;
};

export const REG_COLUMNS: [keyof Registration, string][] = [
  ['fullName', 'Full Name'], ['sex', 'Sex'], ['currentDistrict', 'Current District'], ['dateOfBirth', 'Date of Birth'],
  ['contactNumber', 'Contact Number'], ['currentVillage', 'Current Village'], ['nearestLandmark', 'Nearest Landmark'],
  ['homeCell', 'Home Cell'], ['homeDistrict', 'Home District'], ['homeVillage', 'Home Village'],
  ['nextOfKinName', 'Next of Kin Name'], ['nextOfKinPhone', 'Next of Kin Phone number'],
];

export const HOME_CELLS: string[] = ['Ndalama 1', 'Ndalama 2', 'Nachipere', 'Mzuwa', 'Magombo', 'Sports Club', 'Molande', 'Chibwana', 'Comforzi', 'Boma'];
