"""Administrative SQL Connect operations. Never part of the web connector."""
STATE='''query State($ids:[String!]!) {
      pilotMembers(where:{learnerUid:{in:$ids}},limit:3) { learnerUid expiresAt }
      enrollments(where:{learnerUid:{in:$ids}},limit:3) { learnerUid edition }
    }'''

STOP='''mutation Stop($ids:[String!]!) @transaction {
      pilotMember_deleteMany(where:{learnerUid:{in:$ids}})
    }'''

INVITE='''mutation Invite($a:String!,$b:String!,$until:Timestamp!) @transaction {
          first:pilotMember_insert(data:{learnerUid:$a,expiresAt:$until})
          second:pilotMember_insert(data:{learnerUid:$b,expiresAt:$until})
        }'''
