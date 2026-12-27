// Respostas usadas pelos testes no terminal e no navegador.
module.exports=function solved(step,key,names){
 if(step.solution)return step.solution
 const edit={
 '01':['"orders.csv"','"items.csv"'],
 '20':['delivered < due','delivered <= due'],
 '22':['\n]\nfor','\n    ("0","2026-02-04","2026-02-05"),\n]\nfor'],
 '30':['1001, 1002]','1001, 1002, 1003]'],
 '31':['1003, 1001]','1003, 1001, 9999]'],
 '32':['n = 10','n = 1000'],
 '40':['row["store_id"])','row["store_id"], row["amount"])'],
 '51':['print("OK")',`assert status("0","2026-02-02","2026-02-02") == "${names.onTime}"`],
 '53':['suite =',`    def test_late(self):\n        self.assertEqual(status("0","2026-02-04","2026-02-05"), "${names.late}")\n\nsuite =`]
 }[key]
 if(!edit)return step.code
 return step.code.replace(...edit)
}
