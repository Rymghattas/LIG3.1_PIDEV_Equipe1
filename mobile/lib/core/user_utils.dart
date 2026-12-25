Map<String, dynamic> normalizeUser(Map<String, dynamic> value) {
  final nestedUser = value['user'];
  final idUser = value['idUser'] ?? (nestedUser is Map ? nestedUser['idUser'] : null);
  if (value['role'] == 'ADMIN') return {...value, 'idUser': idUser, 'role': 'ADMIN'};
  if (value['idOrganization'] != null) return {...value, 'idUser': idUser, 'role': 'ORGANISATION'};
  if (value['idDeveloper'] != null) return {...value, 'idUser': idUser, 'role': 'DEVELOPPEUR'};
  return {...value, if (idUser != null) 'idUser': idUser};
}
