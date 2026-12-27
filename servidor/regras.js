// GERADO por montagem a partir do jogo (mesmas regras do celular). Não edite à mão.
import * as R from './partida.js';
const MAPAS = [{"solidos":[["c",2,-18.224999999999998,0,1.9499999999999993,1.9],["c",0,-18.224999999999998,0,1.9499999999999993,1.9],["c",1,-18.224999999999998,0,1.9499999999999993,1.9],["c",3,-18.75,0,0.3,1],["c",2,18.224999999999998,0,1.9499999999999993,1.9],["c",0,18.224999999999998,0,1.9499999999999993,1.9],["c",1,18.224999999999998,0,1.9499999999999993,1.9],["c",3,18.75,0,0.3,1],["c",0,-3.4,-23.6,3.6,0.76],["c",0,3.4,-23.6,3.6,0.76],["c",0,-5.6,-19.2,0.76,2.4],["c",0,5.6,-19.2,0.76,2.4],["r",0,0,-20.2,1.25],["c",0,-9.3,-4.4,0.76,2.2],["c",0,-15.4,-2.75,1.2,0.55],["c",0,-16.7,-2.75,1.2,0.55],["r",0,-10.8,-4.4,0.3],["c",0,13,-11.7,5.4,0.76],["c",0,13,-7.4,2.6,0.76],["c",0,17.55,-3.6,0.55,1.4],["r",0,11.6,-10.4,0.3],["r",0,14.6,-10.4,0.3],["c",0,-13,10.6,5.4,0.76],["c",0,-17.3,6,0.76,2.6],["c",0,-8.5,4,0.55,1.6],["r",0,-12,9.2,0.3],["r",0,-14,9.2,0.3],["c",0,9,3.9,0.76,1.7],["c",1,-5.4,4.7,1.96,3.5],["c",1,5.4,4.7,1.96,3.5],["c",1,-7.3,-4.6,0.76,2.2],["c",1,-9.2,-6.4,0.76,1.8],["c",1,-16.4,10.95,1.35,0.55],["c",1,-14.7,10.95,1.35,0.55],["c",1,-12.999999999999998,10.95,1.35,0.55],["c",1,-11.299999999999999,10.95,1.35,0.55],["c",1,-9.599999999999998,10.95,1.35,0.55],["c",1,-17.4,6.4,0.76,2.2],["c",1,-8.45,4.2,0.55,1.6],["c",1,10.2,-12.8,1.95,0.85],["c",1,12.4,-12.8,1.95,0.85],["c",1,9.2,10.95,1.4,0.55],["r",1,8.7,3,0.3],["r",1,9.4,3,0.3],["c",0,-6.6,-4.4,0.55,1.8],["c",0,-6.6,-6,0.55,1.2],["c",0,4.6,-6.5,2.6,0.76],["r",2,0,-10.2,1.15],["c",2,-5,-13.6,3,0.76],["c",2,5,-13.6,3,0.76],["r",2,-4.2,-12.3,0.3],["r",2,4.2,-12.3,0.3],["c",2,-16.75,-11,2.25,1.1],["c",2,-16.75,-8.7,2.25,1.1],["c",2,-16.75,-6.4,2.25,1.1],["c",2,-16.75,-4.1,2.25,1.1],["c",2,-9,-2.7,1.2,0.55],["c",2,-8.65,-4.3,0.55,1.2],["c",2,15,-5,4,1],["c",2,15,-7.6,4,1],["c",2,15,-10.2,4,1],["r",2,9.2,-11.4,0.52],["c",2,-13.6,4,2.1,1],["c",2,-13.6,6.2,2.1,1],["r",2,-11.6,9.6,0.36],["c",2,-3,10.8,1.6,0.7],["c",3,0,-11.2,5,5],["c",3,-7.3,-14.6,0.76,2.2],["c",3,7.6,-14,0.55,1.6],["r",3,-16.4,-10.6,1.18],["r",3,-16.4,-7.4,1.18],["r",3,-16.4,-4.2,1.18],["c",3,-9.05,-4.4,0.76,2],["c",3,17.5,-11,0.85,1.95],["c",3,17.5,-8.7,0.85,1.95],["c",3,17.5,-6.4,0.85,1.95],["c",3,17.5,-4.1,0.85,1.95],["c",3,9.1,-4.4,0.76,2],["c",3,-14.2,3.6,1.05,1.1],["c",3,-14.2,5.1,1.05,1.1],["c",3,-14.2,6.6,1.05,1.1],["c",3,-14.2,8.1,1.05,1.1],["c",3,-4.1,10.5,4.7,1],["r",2,-14.3,-11.7,0.42],["r",2,-9,10.5,0.42],["r",0,0,0,1.78],["c",0,-16.3,-5,2.9,1.6],["c",0,-16.3,-7.6,2.9,1.6],["c",0,-16.3,-10.2,2.9,1.6],["c",0,11,10.8,1.8,0.7],["c",0,13.6,10.8,1.8,0.7],["c",0,16.2,10.8,1.8,0.7],["c",1,-3.2,-3.2,2.1,1.6],["c",1,3.2,-3.2,2.1,1.6],["r",1,-13,-7.8,1],["c",1,17.3,-12.6,1.1,1.1],["c",1,16.4,3.9,2.5,2.5],["c",1,16.4,6.8,2.5,2.5],["c",1,16.4,9.7,2.5,2.5]],"armarios":[{"i":0,"h":2.1,"e":"med","andar":0,"x":-15.4,"z":-2.75,"ry":3.141592653589793,"fx":-15.4,"fz":-3.745},{"i":1,"h":2.1,"e":"med","andar":0,"x":-16.7,"z":-2.75,"ry":3.141592653589793,"fx":-16.7,"fz":-3.745},{"i":2,"h":2.1,"e":"lab","andar":0,"x":17.55,"z":-3.6,"ry":-1.5707963267948966,"fx":16.555,"fz":-3.6},{"i":3,"h":2.2,"e":"seg","andar":0,"x":-8.5,"z":4,"ry":-1.5707963267948966,"fx":-9.495,"fz":4},{"i":4,"h":2.1,"e":"lim","andar":1,"x":9.2,"z":10.95,"ry":3.141592653589793,"fx":9.2,"fz":9.955},{"i":5,"h":2.1,"e":"ref","andar":0,"x":-6.6,"z":-4.4,"ry":1.5707963267948966,"fx":-5.6049999999999995,"fz":-4.4},{"i":6,"h":2.1,"e":"ref","andar":0,"x":-6.6,"z":-6,"ry":1.5707963267948966,"fx":-5.6049999999999995,"fz":-6},{"i":7,"h":2.1,"e":"dor","andar":2,"x":-9,"z":-2.7,"ry":3.141592653589793,"fx":-9,"fz":-3.6950000000000003},{"i":8,"h":2.1,"e":"dor","andar":2,"x":-8.65,"z":-4.3,"ry":-1.5707963267948966,"fx":-9.645,"fz":-4.3},{"i":9,"h":2.2,"e":"han","andar":3,"x":7.6,"z":-14,"ry":-1.5707963267948966,"fx":6.6049999999999995,"fz":-14}],"radios":[{"x":4.6,"y":0.85,"z":-6.42,"ry":0,"andar":0},{"x":-14.3,"y":0.72,"z":-11.7,"ry":0.3,"andar":2},{"x":-9,"y":0.72,"z":10.5,"ry":3.141592653589793,"andar":2},{"x":-7.25,"y":0.85,"z":-14.6,"ry":1.5707963267948966,"andar":3}],"paineis":[{"elev":false,"porta":["ref","cn"],"espaco":"ref","x":2.05,"z":-6.3500000000000005,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["ref","cn"],"espaco":"cn","x":1.4,"z":-7.95,"olhar":0,"andar":0},{"elev":false,"porta":["ref","co"],"espaco":"ref","x":-6.3500000000000005,"z":2.05,"olhar":-1.5707963267948966,"andar":0},{"elev":false,"porta":["ref","co"],"espaco":"co","x":-7.95,"z":1.4,"olhar":1.5707963267948966,"andar":0},{"elev":false,"porta":["ref","cl"],"espaco":"ref","x":6.3500000000000005,"z":2.05,"olhar":1.5707963267948966,"andar":0},{"elev":false,"porta":["ref","cl"],"espaco":"cl","x":7.95,"z":1.4,"olhar":-1.5707963267948966,"andar":0},{"elev":false,"porta":["ref","cs"],"espaco":"ref","x":2.05,"z":6.3500000000000005,"olhar":0,"andar":0},{"elev":false,"porta":["ref","cs"],"espaco":"cs","x":2.05,"z":7.95,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["cn","pon"],"espaco":"cn","x":1.4,"z":-14.35,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["cn","pon"],"espaco":"pon","x":2.05,"z":-15.950000000000001,"olhar":0,"andar":0},{"elev":false,"porta":["co","med"],"espaco":"co","x":-10.45,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["co","med"],"espaco":"med","x":-10.45,"z":-2.95,"olhar":0,"andar":0},{"elev":false,"porta":["co","seg"],"espaco":"co","x":-10.45,"z":1.3499999999999999,"olhar":0,"andar":0},{"elev":false,"porta":["co","seg"],"espaco":"seg","x":-10.45,"z":2.95,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["cl","lab"],"espaco":"cl","x":14.55,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["cl","lab"],"espaco":"lab","x":14.55,"z":-2.95,"olhar":0,"andar":0},{"elev":false,"porta":["cl","oxi"],"espaco":"cl","x":14.55,"z":1.3499999999999999,"olhar":0,"andar":0},{"elev":false,"porta":["cl","oxi"],"espaco":"oxi","x":14.55,"z":2.95,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["maq","bo"],"espaco":"maq","x":-7.3500000000000005,"z":2.05,"olhar":-1.5707963267948966,"andar":1},{"elev":false,"porta":["maq","bo"],"espaco":"bo","x":-8.950000000000001,"z":1.4,"olhar":1.5707963267948966,"andar":1},{"elev":false,"porta":["maq","bl"],"espaco":"maq","x":7.3500000000000005,"z":2.05,"olhar":1.5707963267948966,"andar":1},{"elev":false,"porta":["maq","bl"],"espaco":"bl","x":8.950000000000001,"z":1.4,"olhar":-1.5707963267948966,"andar":1},{"elev":false,"porta":["maq","bm"],"espaco":"maq","x":2.05,"z":-6.3500000000000005,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["maq","bm"],"espaco":"bm","x":1.4,"z":-7.95,"olhar":0,"andar":1},{"elev":false,"porta":["maq","bs"],"espaco":"maq","x":2.05,"z":6.3500000000000005,"olhar":0,"andar":1},{"elev":false,"porta":["maq","bs"],"espaco":"bs","x":2.05,"z":7.95,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bo","rea"],"espaco":"bo","x":-10.45,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bo","rea"],"espaco":"rea","x":-10.45,"z":-2.95,"olhar":0,"andar":1},{"elev":false,"porta":["bl","dep"],"espaco":"bl","x":14.55,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bl","dep"],"espaco":"dep","x":14.55,"z":-2.95,"olhar":0,"andar":1},{"elev":false,"porta":["bo","ele"],"espaco":"bo","x":-10.45,"z":1.3499999999999999,"olhar":0,"andar":1},{"elev":false,"porta":["bo","ele"],"espaco":"ele","x":-10.45,"z":2.95,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bl","lim"],"espaco":"bl","x":14.55,"z":1.3499999999999999,"olhar":0,"andar":1},{"elev":false,"porta":["bl","lim"],"espaco":"lim","x":14.55,"z":2.95,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["tc","obs"],"espaco":"tc","x":2.05,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["tc","obs"],"espaco":"obs","x":2.05,"z":-2.95,"olhar":0,"andar":2},{"elev":false,"porta":["tc","dor"],"espaco":"tc","x":-10.95,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["tc","dor"],"espaco":"dor","x":-10.95,"z":-2.95,"olhar":0,"andar":2},{"elev":false,"porta":["tc","est"],"espaco":"tc","x":15.05,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["tc","est"],"espaco":"est","x":15.05,"z":-2.95,"olhar":0,"andar":2},{"elev":false,"porta":["tc","tre"],"espaco":"tc","x":-5.95,"z":1.3499999999999999,"olhar":0,"andar":2},{"elev":false,"porta":["tc","tre"],"espaco":"tre","x":-5.95,"z":2.95,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["pc","han"],"espaco":"pc","x":2.05,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":3},{"elev":false,"porta":["pc","han"],"espaco":"han","x":2.05,"z":-2.95,"olhar":0,"andar":3},{"elev":false,"porta":["pc","tan"],"espaco":"pc","x":-10.95,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":3},{"elev":false,"porta":["pc","tan"],"espaco":"tan","x":-10.95,"z":-2.95,"olhar":0,"andar":3},{"elev":false,"porta":["pc","bat"],"espaco":"pc","x":15.05,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":3},{"elev":false,"porta":["pc","bat"],"espaco":"bat","x":15.05,"z":-2.95,"olhar":0,"andar":3},{"elev":false,"porta":["pc","rec"],"espaco":"pc","x":-5.95,"z":1.3499999999999999,"olhar":0,"andar":3},{"elev":false,"porta":["pc","rec"],"espaco":"rec","x":-5.95,"z":2.95,"olhar":3.141592653589793,"andar":3},{"elev":true,"porta":["cs","el0"],"espaco":"cs","x":4.099999999999999,"z":9.649999999999999,"olhar":0,"andar":0},{"elev":true,"porta":["bs","el1"],"espaco":"bs","x":4.099999999999999,"z":9.649999999999999,"olhar":0,"andar":1},{"elev":true,"porta":["ts","el2"],"espaco":"ts","x":7.119999999999999,"z":9.649999999999999,"olhar":0,"andar":2},{"elev":true,"porta":["ps","el3"],"espaco":"ps","x":7.119999999999999,"z":9.649999999999999,"olhar":0,"andar":3}],"caixas":[{"i":0,"x":6.4,"z":6.4,"r":0,"andar":0},{"i":1,"x":6.4,"z":5.3,"r":1.57,"andar":0},{"i":2,"x":16.2,"z":-12.6,"r":1.57,"andar":1},{"i":3,"x":17.3,"z":-11.5,"r":3.1,"andar":1},{"i":4,"x":17.3,"z":-4,"r":0,"andar":1}],"extintores":[{"i":0,"x":6.5,"z":-6.6,"andar":0},{"i":1,"x":8.5,"z":-3,"andar":0},{"i":2,"x":-17.5,"z":3,"andar":0},{"i":3,"x":7.5,"z":-6.5,"andar":1},{"i":4,"x":-17.5,"z":-2.8,"andar":1},{"i":5,"x":-17.5,"z":3,"andar":1},{"i":6,"x":17.4,"z":-2.9,"andar":2},{"i":7,"x":7.4,"z":-3,"andar":3},{"i":8,"x":-14.4,"z":2.9,"andar":3}],"vagas":[3.9,6.8,9.7],"tarefas":[{"nome":"Digitar o código","sala":"pon","x":-3.4,"z":-22.6,"rumo":3.141592653589793,"anim":"Digitar_Painel"},{"nome":"Consertar a fiação","sala":"ele","x":-16.4,"z":6.4,"rumo":-1.5707963267948966,"anim":"Consertar"},{"nome":"Trocar o filtro de ar","sala":"oxi","x":13.6,"z":9.8,"rumo":0,"anim":"Consertar"},{"nome":"Religar o gerador","sala":"maq","x":3.2,"z":-1.75,"rumo":3.141592653589793,"anim":"Consertar"},{"nome":"Regar as plantas","sala":"est","x":12.3,"z":-7.6,"rumo":1.5707963267948966,"anim":"Consertar"},{"nome":"Alinhar o telescópio","sala":"obs","x":0,"z":-8.4,"rumo":3.141592653589793,"anim":"Digitar_Painel"},{"nome":"Separar a reciclagem","sala":"rec","x":-4.2,"z":9.35,"rumo":0,"anim":"Consertar"},{"nome":"Carregar as baterias","sala":"bat","x":16.4,"z":-7.5,"rumo":1.5707963267948966,"anim":"Consertar"}],"laboratorio":{"sala":"lab","x":13,"z":-6.4,"rumo":3.141592653589793},"consertos":{"luz":[{"nome":"Religar as luzes","sala":"ele","x":-16.4,"z":6.4,"rumo":-1.5707963267948966,"anim":"Consertar"}],"oxi":[{"nome":"Código do oxigênio","sala":"oxi","x":9.95,"z":3.9,"rumo":-1.5707963267948966,"anim":"Digitar_Painel"},{"nome":"Código do oxigênio","sala":"pon","x":3.4,"z":-22.6,"rumo":3.141592653589793,"anim":"Digitar_Painel"}],"grav":{"nome":"Religar a gravidade","anim":"Digitar_Painel"}},"musicas":[{"dura":96},{"dura":99},{"dura":94},{"dura":180.5},{"dura":181.5},{"dura":180}]},{"solidos":[["c",2,-24.224999999999998,0,1.9499999999999993,1.9],["c",0,-24.224999999999998,0,1.9499999999999993,1.9],["c",1,-24.75,0,0.3,1],["c",2,24.224999999999998,0,1.9499999999999993,1.9],["c",0,24.224999999999998,0,1.9499999999999993,1.9],["c",1,24.75,0,0.3,1],["r",2,0,-11.5,1],["c",2,-2.9,-16.4,3,0.76],["c",2,2.9,-16.4,3,0.76],["r",2,-2.9,-15.1,0.3],["r",2,2.9,-15.1,0.3],["c",2,-7.4,-20.8,5,0.76],["c",2,7.4,-20.8,5,0.76],["c",2,-12.2,-12.6,0.76,4],["c",2,12.2,-12.6,0.76,4],["r",2,-1.8873993636967066,-5.804587491505355,0.42],["r",2,-3.1871171875253004,-6.416469333919503,0.42],["r",2,-4.304136545397137,-7.3197597439170075,0.42],["r",2,-5.17442536346003,-8.46267845660333,0.42],["r",2,-5.74809516173535,-9.779708742208268,0.42],["r",2,1.8873993636967066,-5.804587491505355,0.42],["r",2,3.1871171875253004,-6.416469333919503,0.42],["r",2,4.304136545397137,-7.3197597439170075,0.42],["r",2,5.17442536346003,-8.46267845660333,0.42],["r",2,5.74809516173535,-9.779708742208268,0.42],["r",2,-9,-5.6,0.52],["r",2,9,-5.6,0.52],["r",2,-19,-9,2],["r",2,-17.60966593804781,-6.455010570517919,0.3],["r",2,-16.10080747072956,-8.931569902656362,0.3],["r",2,-17.49114153268175,-11.476559332138443,0.3],["r",2,-20.39033406195219,-11.544989429482081,0.3],["r",2,-21.89919252927044,-9.068430097343638,0.3],["r",2,-20.50885846731825,-6.523440667861557,0.3],["c",2,-21.6,-3.2,3.2,0.76],["c",2,-14.6,-13.9,1.6,0.55],["c",2,23.6,-5.4,2.1,1],["c",2,23.6,-7.6,2.1,1],["r",2,17.2,-13,0.36],["r",2,21.8,-13,0.36],["c",2,14.9,-2.75,1.4,0.55],["r",2,-7,7.3,1.2],["c",2,-13.6,10.6,2.6,1],["c",2,-3,11.6,2.6,1],["c",2,0.9,9.4,1,2.6],["c",2,-15.9,5,0.76,2.6],["c",2,20.8,10.9,2.25,1.1],["c",2,20.8,8.4,2.25,1.1],["c",2,20.8,5.9,2.25,1.1],["r",2,13.6,8,0.72],["r",2,12,8,0.3],["r",2,15.2,8,0.3],["r",2,13.6,9.6,0.3],["c",2,9,12.95,1.3,0.55],["c",2,16,12.95,1.3,0.55],["c",0,5.6,-6,3,0.76],["c",0,-8.6,-4.6,0.55,1.8],["c",0,-8.6,-3,0.55,1.2],["r",0,-6.4,5,0.78],["r",0,6,4.4,0.78],["r",0,-7.6,4.6,0.3],["r",0,6,5.8,0.3],["r",0,-12.6,-9.7,0.34],["r",0,12.6,-9.7,0.34],["r",0,-12.7,-5.6,0.34],["r",0,-12.7,5.6,0.34],["r",0,12.7,-5.6,0.34],["r",0,12.7,5.6,0.34],["c",0,-15,-12.6,2.2,0.76],["c",0,-23.6,-12.85,1.2,0.55],["c",0,-22.3,-12.85,1.2,0.55],["c",0,-18,-8,0.76,2.2],["r",0,-15.4,-11.3,0.3],["c",0,19.3,-8,3,0.76],["c",0,21.6,-12.6,5,0.76],["c",0,14.05,-4.2,0.55,1.4],["r",0,20.4,-11.3,0.3],["r",0,22.8,-11.3,0.3],["r",0,24.1,-10.6,0.72],["r",0,24.1,-5.2,0.72],["c",0,-20.6,12.6,5.6,0.76],["c",0,-24.2,10.4,0.76,2.6],["c",0,-14.05,4.6,0.55,1.6],["r",0,-21.6,11.2,0.3],["r",0,-19.6,11.2,0.3],["r",0,-17.6,7,0.95],["c",0,20.6,5.6,4,1],["c",0,20.6,8,4,1],["c",0,20.6,10.4,4,1],["r",0,23.75,12,1.15],["r",0,14.4,3.1,0.52],["c",1,0,-14.1,3.6,7.6],["c",1,0,-15.6,7.6,2.9],["c",1,-9.3,-13,0.76,2.6],["c",1,9.65,-11.4,0.55,1.6],["c",1,13.4,-10.4,4.8,2.1],["c",1,21.4,-10.4,4.8,2.1],["c",1,21,-3.1,2.8,0.76],["c",1,12.6,-2.75,1.5,0.55],["c",1,13,-21.5,2.2,0.76],["c",1,21.2,-16,0.76,2.2],["r",1,14,-20.2,0.25],["r",1,18.8,-20.2,0.25],["r",1,14,-15.4,0.25],["r",1,18.8,-15.4,0.25],["c",1,-22.6,-11.8,1.95,0.85],["c",1,-20.2,-11.8,1.95,0.85],["r",1,-13,-11.5,0.4],["r",1,-12.2,-11.5,0.4],["r",1,-12.6,-10.8,0.4],["c",1,-10.65,-3.6,0.55,1.5],["c",1,-20.2,-21.95,1.35,0.55],["c",1,-18.5,-21.95,1.35,0.55],["c",1,-16.8,-21.95,1.35,0.55],["c",1,-15.1,-21.95,1.35,0.55],["c",1,-13.399999999999999,-21.95,1.35,0.55],["c",1,-21.1,-16.2,0.76,2.4],["r",1,-15.8,-19.2,0.76],["r",1,-15.8,-15.6,0.76],["c",1,-7.05,8,0.76,2],["c",1,-15.8,7,1.05,1.1],["c",1,-15.8,8.4,1.05,1.1],["c",1,-15.8,9.8,1.05,1.1],["c",1,-10.4,10.5,4.3,1],["r",1,-23.5,4,1.18],["r",1,-23.5,6.8,1.18],["c",1,-19.6,10.5,2.6,0.76],["c",1,24.5,4.2,0.85,1.95],["c",1,24.5,6.5,0.85,1.95],["c",1,24.5,8.8,0.85,1.95],["c",1,19.1,7.4,0.76,2],["c",1,9.2,10.95,1.4,0.55],["r",1,9.4,3,0.3],["r",1,10.1,3,0.3],["r",2,20.6,3.4,0.42],["r",2,14.4,-13.3,0.42],["r",0,0,0,1.78],["c",0,-23.2,-4.6,2.9,1.6],["c",0,-23.2,-7.4,2.9,1.6],["c",0,-23.2,-10.2,2.9,1.6],["c",1,-6.2,10.8,1.8,0.7],["c",1,-4.2,10.8,1.8,0.7],["c",1,1.2,10.8,1.8,0.7],["c",1,13.4,-7,2.1,1.6],["c",1,21.4,-7,2.1,1.6],["r",1,16.4,-17.8,1],["c",1,-24.3,-11.6,1.1,1.1],["c",1,16.4,3.9,2.5,2.5],["c",1,16.4,6.8,2.5,2.5],["c",1,16.4,9.7,2.5,2.5]],"armarios":[{"i":0,"h":2.1,"e":"mps","andar":2,"x":-14.6,"z":-13.9,"ry":0,"fx":-14.6,"fz":-12.905000000000001},{"i":1,"h":2.1,"e":"tre","andar":2,"x":14.9,"z":-2.75,"ry":3.141592653589793,"fx":14.9,"fz":-3.745},{"i":2,"h":2.1,"e":"dor","andar":2,"x":9,"z":12.95,"ry":3.141592653589793,"fx":9,"fz":11.955},{"i":3,"h":2.1,"e":"dor","andar":2,"x":16,"z":12.95,"ry":3.141592653589793,"fx":16,"fz":11.955},{"i":4,"h":2.1,"e":"ref","andar":0,"x":-8.6,"z":-4.6,"ry":1.5707963267948966,"fx":-7.6049999999999995,"fz":-4.6},{"i":5,"h":2.1,"e":"ref","andar":0,"x":-8.6,"z":-3,"ry":1.5707963267948966,"fx":-7.6049999999999995,"fz":-3},{"i":6,"h":2.1,"e":"med","andar":0,"x":-23.6,"z":-12.85,"ry":0,"fx":-23.6,"fz":-11.855},{"i":7,"h":2.1,"e":"med","andar":0,"x":-22.3,"z":-12.85,"ry":0,"fx":-22.3,"fz":-11.855},{"i":8,"h":2.1,"e":"lab","andar":0,"x":14.05,"z":-4.2,"ry":1.5707963267948966,"fx":15.045,"fz":-4.2},{"i":9,"h":2.2,"e":"seg","andar":0,"x":-14.05,"z":4.6,"ry":-1.5707963267948966,"fx":-15.045,"fz":4.6},{"i":10,"h":2.2,"e":"han","andar":1,"x":9.65,"z":-11.4,"ry":-1.5707963267948966,"fx":8.655000000000001,"fz":-11.4},{"i":11,"h":2.2,"e":"maq","andar":1,"x":12.6,"z":-2.75,"ry":3.141592653589793,"fx":12.6,"fz":-3.745},{"i":12,"h":2.2,"e":"dep","andar":1,"x":-10.65,"z":-3.6,"ry":-1.5707963267948966,"fx":-11.645,"fz":-3.6},{"i":13,"h":2.1,"e":"lim","andar":1,"x":9.2,"z":10.95,"ry":3.141592653589793,"fx":9.2,"fz":9.955}],"radios":[{"x":5.6,"y":0.85,"z":-5.92,"ry":0,"andar":0},{"x":20.6,"y":0.72,"z":3.4,"ry":-0.5,"andar":2},{"x":14.4,"y":0.72,"z":-13.3,"ry":0.6,"andar":2},{"x":-9.25,"y":0.85,"z":-13,"ry":1.5707963267948966,"andar":1}],"paineis":[{"elev":false,"porta":["ref","cn"],"espaco":"ref","x":2.05,"z":-5.8500000000000005,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["ref","cn"],"espaco":"cn","x":2.05,"z":-7.45,"olhar":0,"andar":0},{"elev":false,"porta":["ref","cs"],"espaco":"ref","x":2.05,"z":5.8500000000000005,"olhar":0,"andar":0},{"elev":false,"porta":["ref","cs"],"espaco":"cs","x":2.05,"z":7.45,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["ref","co"],"espaco":"ref","x":-8.35,"z":2.05,"olhar":-1.5707963267948966,"andar":0},{"elev":false,"porta":["ref","co"],"espaco":"co","x":-9.950000000000001,"z":2.05,"olhar":1.5707963267948966,"andar":0},{"elev":false,"porta":["ref","cl"],"espaco":"ref","x":8.35,"z":2.05,"olhar":1.5707963267948966,"andar":0},{"elev":false,"porta":["ref","cl"],"espaco":"cl","x":9.950000000000001,"z":2.05,"olhar":-1.5707963267948966,"andar":0},{"elev":false,"porta":["ow","med"],"espaco":"ow","x":-16.95,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["ow","med"],"espaco":"med","x":-16.95,"z":-2.95,"olhar":0,"andar":0},{"elev":false,"porta":["cn","med"],"espaco":"cn","x":-12.649999999999999,"z":-7.3999999999999995,"olhar":-1.5707963267948966,"andar":0},{"elev":false,"porta":["cn","med"],"espaco":"med","x":-14.25,"z":-6.500000000000001,"olhar":1.5707963267948966,"andar":0},{"elev":false,"porta":["ow","seg"],"espaco":"ow","x":-16.95,"z":1.3499999999999999,"olhar":0,"andar":0},{"elev":false,"porta":["ow","seg"],"espaco":"seg","x":-16.95,"z":2.95,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["cs","seg"],"espaco":"cs","x":-12.649999999999999,"z":9.700000000000001,"olhar":-1.5707963267948966,"andar":0},{"elev":false,"porta":["cs","seg"],"espaco":"seg","x":-14.25,"z":10.600000000000001,"olhar":1.5707963267948966,"andar":0},{"elev":false,"porta":["oe","lab"],"espaco":"oe","x":21.05,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["oe","lab"],"espaco":"lab","x":21.05,"z":-2.95,"olhar":0,"andar":0},{"elev":false,"porta":["cn","lab"],"espaco":"cn","x":12.649999999999999,"z":-7.3999999999999995,"olhar":1.5707963267948966,"andar":0},{"elev":false,"porta":["cn","lab"],"espaco":"lab","x":14.25,"z":-6.500000000000001,"olhar":-1.5707963267948966,"andar":0},{"elev":false,"porta":["oe","est"],"espaco":"oe","x":21.05,"z":1.3499999999999999,"olhar":0,"andar":0},{"elev":false,"porta":["oe","est"],"espaco":"est","x":21.05,"z":2.95,"olhar":3.141592653589793,"andar":0},{"elev":false,"porta":["cs","est"],"espaco":"cs","x":12.649999999999999,"z":9.700000000000001,"olhar":1.5707963267948966,"andar":0},{"elev":false,"porta":["cs","est"],"espaco":"est","x":14.25,"z":10.600000000000001,"olhar":-1.5707963267948966,"andar":0},{"elev":false,"porta":["tc","pon"],"espaco":"tc","x":-3.95,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["tc","pon"],"espaco":"pon","x":-3.95,"z":-2.95,"olhar":0,"andar":2},{"elev":false,"porta":["tc","pon"],"espaco":"tc","x":8.05,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["tc","pon"],"espaco":"pon","x":8.05,"z":-2.95,"olhar":0,"andar":2},{"elev":false,"porta":["tc","mps"],"espaco":"tc","x":-16.95,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["tc","mps"],"espaco":"mps","x":-16.95,"z":-2.95,"olhar":0,"andar":2},{"elev":false,"porta":["pon","mps"],"espaco":"pon","x":-12.35,"z":-5.95,"olhar":-1.5707963267948966,"andar":2},{"elev":false,"porta":["pon","mps"],"espaco":"mps","x":-13.950000000000001,"z":-5.95,"olhar":1.5707963267948966,"andar":2},{"elev":false,"porta":["tc","tre"],"espaco":"tc","x":21.05,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["tc","tre"],"espaco":"tre","x":21.05,"z":-2.95,"olhar":0,"andar":2},{"elev":false,"porta":["pon","tre"],"espaco":"pon","x":12.35,"z":-5.95,"olhar":1.5707963267948966,"andar":2},{"elev":false,"porta":["pon","tre"],"espaco":"tre","x":13.950000000000001,"z":-5.95,"olhar":-1.5707963267948966,"andar":2},{"elev":false,"porta":["tc","obs"],"espaco":"tc","x":-4.95,"z":1.3499999999999999,"olhar":0,"andar":2},{"elev":false,"porta":["tc","obs"],"espaco":"obs","x":-4.95,"z":2.95,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["obs","ts"],"espaco":"obs","x":2.25,"z":8.05,"olhar":1.5707963267948966,"andar":2},{"elev":false,"porta":["obs","ts"],"espaco":"ts","x":3.8499999999999996,"z":8.05,"olhar":-1.5707963267948966,"andar":2},{"elev":false,"porta":["ts","dor"],"espaco":"ts","x":7.250000000000001,"z":8.05,"olhar":1.5707963267948966,"andar":2},{"elev":false,"porta":["ts","dor"],"espaco":"dor","x":8.850000000000001,"z":8.05,"olhar":-1.5707963267948966,"andar":2},{"elev":false,"porta":["tc","dor"],"espaco":"tc","x":17.05,"z":1.3499999999999999,"olhar":0,"andar":2},{"elev":false,"porta":["tc","dor"],"espaco":"dor","x":17.05,"z":2.95,"olhar":3.141592653589793,"andar":2},{"elev":false,"porta":["bc","han"],"espaco":"bc","x":-2.95,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bc","han"],"espaco":"han","x":-2.95,"z":-2.95,"olhar":0,"andar":1},{"elev":false,"porta":["bc","han"],"espaco":"bc","x":7.05,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bc","han"],"espaco":"han","x":7.05,"z":-2.95,"olhar":0,"andar":1},{"elev":false,"porta":["bc","maq"],"espaco":"bc","x":19.05,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bc","maq"],"espaco":"maq","x":19.05,"z":-2.95,"olhar":0,"andar":1},{"elev":false,"porta":["han","maq"],"espaco":"han","x":9.35,"z":-4.95,"olhar":1.5707963267948966,"andar":1},{"elev":false,"porta":["han","maq"],"espaco":"maq","x":10.950000000000001,"z":-4.95,"olhar":-1.5707963267948966,"andar":1},{"elev":false,"porta":["maq","rea"],"espaco":"maq","x":18.05,"z":-11.649999999999999,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["maq","rea"],"espaco":"rea","x":18.05,"z":-13.25,"olhar":0,"andar":1},{"elev":false,"porta":["han","rea"],"espaco":"han","x":9.35,"z":-14.95,"olhar":1.5707963267948966,"andar":1},{"elev":false,"porta":["han","rea"],"espaco":"rea","x":10.950000000000001,"z":-14.95,"olhar":-1.5707963267948966,"andar":1},{"elev":false,"porta":["bc","dep"],"espaco":"bc","x":-14.95,"z":-1.3499999999999999,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bc","dep"],"espaco":"dep","x":-14.95,"z":-2.95,"olhar":0,"andar":1},{"elev":false,"porta":["han","dep"],"espaco":"han","x":-9.35,"z":-4.95,"olhar":-1.5707963267948966,"andar":1},{"elev":false,"porta":["han","dep"],"espaco":"dep","x":-10.950000000000001,"z":-4.95,"olhar":1.5707963267948966,"andar":1},{"elev":false,"porta":["dep","ele"],"espaco":"dep","x":-13.95,"z":-11.649999999999999,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["dep","ele"],"espaco":"ele","x":-13.95,"z":-13.25,"olhar":0,"andar":1},{"elev":false,"porta":["han","ele"],"espaco":"han","x":-9.35,"z":-14.95,"olhar":-1.5707963267948966,"andar":1},{"elev":false,"porta":["han","ele"],"espaco":"ele","x":-10.950000000000001,"z":-14.95,"olhar":1.5707963267948966,"andar":1},{"elev":false,"porta":["bc","oxi"],"espaco":"bc","x":-1.9500000000000002,"z":1.3499999999999999,"olhar":0,"andar":1},{"elev":false,"porta":["bc","oxi"],"espaco":"oxi","x":-1.9500000000000002,"z":2.95,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["oxi","bs"],"espaco":"oxi","x":2.25,"z":8.05,"olhar":1.5707963267948966,"andar":1},{"elev":false,"porta":["oxi","bs"],"espaco":"bs","x":3.8499999999999996,"z":8.05,"olhar":-1.5707963267948966,"andar":1},{"elev":false,"porta":["bc","rec"],"espaco":"bc","x":-9.95,"z":1.3499999999999999,"olhar":0,"andar":1},{"elev":false,"porta":["bc","rec"],"espaco":"rec","x":-9.95,"z":2.95,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["rec","oxi"],"espaco":"rec","x":-8.450000000000001,"z":6.6499999999999995,"olhar":1.5707963267948966,"andar":1},{"elev":false,"porta":["rec","oxi"],"espaco":"oxi","x":-6.8500000000000005,"z":6.6499999999999995,"olhar":-1.5707963267948966,"andar":1},{"elev":false,"porta":["bc","tan"],"espaco":"bc","x":-18.95,"z":1.3499999999999999,"olhar":0,"andar":1},{"elev":false,"porta":["bc","tan"],"espaco":"tan","x":-18.95,"z":2.95,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bc","lim"],"espaco":"bc","x":14.55,"z":1.3499999999999999,"olhar":0,"andar":1},{"elev":false,"porta":["bc","lim"],"espaco":"lim","x":14.55,"z":2.95,"olhar":3.141592653589793,"andar":1},{"elev":false,"porta":["bc","bat"],"espaco":"bc","x":23.55,"z":1.3499999999999999,"olhar":0,"andar":1},{"elev":false,"porta":["bc","bat"],"espaco":"bat","x":23.55,"z":2.95,"olhar":3.141592653589793,"andar":1},{"elev":true,"porta":["cs","el0"],"espaco":"cs","x":7.6499999999999995,"z":9.649999999999999,"olhar":0,"andar":0},{"elev":true,"porta":["bs","el1"],"espaco":"bs","x":7.1000000000000005,"z":9.649999999999999,"olhar":0,"andar":1},{"elev":true,"porta":["ts","el2"],"espaco":"ts","x":7.119999999999999,"z":9.649999999999999,"olhar":0,"andar":2}],"caixas":[{"i":0,"x":8.35,"z":5.8,"r":0,"andar":0},{"i":1,"x":8.35,"z":3.2,"r":1.57,"andar":0},{"i":2,"x":-24.3,"z":-3.1,"r":0,"andar":1},{"i":3,"x":-14.8,"z":-11.6,"r":1.57,"andar":1},{"i":4,"x":-22.9,"z":-3.1,"r":0.1,"andar":1}],"extintores":[{"i":0,"x":8.5,"z":-6,"andar":0},{"i":1,"x":14.2,"z":-2.9,"andar":0},{"i":2,"x":-14.2,"z":2.9,"andar":0},{"i":3,"x":10.9,"z":-2.9,"andar":1},{"i":4,"x":21.4,"z":-13.2,"andar":1},{"i":5,"x":-21.4,"z":-13.2,"andar":1},{"i":6,"x":24.4,"z":-2.9,"andar":2},{"i":7,"x":9.4,"z":-2.9,"andar":1},{"i":8,"x":12.4,"z":-2.9,"andar":2}],"vagas":[3.9,6.8,9.7],"tarefas":[{"nome":"Digitar o código","sala":"pon","x":-7.4,"z":-19.8,"rumo":3.141592653589793,"anim":"Digitar_Painel"},{"nome":"Consertar a fiação","sala":"ele","x":-20.1,"z":-16.2,"rumo":-1.5707963267948966,"anim":"Consertar"},{"nome":"Trocar o filtro de ar","sala":"oxi","x":-4.3,"z":9.8,"rumo":0,"anim":"Consertar"},{"nome":"Religar o gerador","sala":"maq","x":13.4,"z":-5.55,"rumo":3.141592653589793,"anim":"Consertar"},{"nome":"Regar as plantas","sala":"est","x":17.9,"z":8,"rumo":1.5707963267948966,"anim":"Consertar"},{"nome":"Alinhar o telescópio","sala":"obs","x":-7,"z":9.15,"rumo":3.141592653589793,"anim":"Digitar_Painel"},{"nome":"Separar a reciclagem","sala":"rec","x":-10.5,"z":9.35,"rumo":0,"anim":"Consertar"},{"nome":"Carregar as baterias","sala":"bat","x":23.4,"z":6.5,"rumo":1.5707963267948966,"anim":"Consertar"}],"laboratorio":{"sala":"lab","x":19.3,"z":-7,"rumo":3.141592653589793},"consertos":{"luz":[{"nome":"Religar as luzes","sala":"ele","x":-20.1,"z":-16.2,"rumo":-1.5707963267948966,"anim":"Consertar"}],"oxi":[{"nome":"Código do oxigênio","sala":"oxi","x":-6.05,"z":8,"rumo":-1.5707963267948966,"anim":"Digitar_Painel"},{"nome":"Código do oxigênio","sala":"pon","x":7.4,"z":-19.8,"rumo":3.141592653589793,"anim":"Digitar_Painel"}],"grav":{"nome":"Religar a gravidade","anim":"Digitar_Painel"}},"musicas":[{"dura":96},{"dura":99},{"dura":94},{"dura":180.5},{"dura":181.5},{"dura":180}]}];
export const CORES = {
  vermelho: 0xd72828, azul: 0x285ad7, verde: 0x2d9b4b, amarelo: 0xf5cd2d,
  laranja: 0xf08228, roxo: 0x8241c3, rosa: 0xeb6eaf, ciano: 0x46c8dc,
  marrom: 0x784b2d, preto: 0x3c3c44, branco: 0xf0f0f0, limao: 0x96d746,
  vinho: 0x7a1836, turquesa: 0x0c8a7e, bege: 0xdcbf8e, cinza: 0x8a939a,
};
function criarMapa() {
// Mapas em dados: para mudar uma sala, mexa só aqui. Cada mapa tem salas, passagens, escadas e grades; o resto do jogo usa o que estiver ligado.
// Medidas em unidades do personagem (1,9 de altura).
// Andares: 2 = topo, 0 = de cima (refeitório), 1 = de baixo, 3 = porão. 4 = a rede de dutos por dentro, montada longe.
const PASSO = 4.6, ALTURA = 3.6, VAO = 1.5, ALTO_PORTA = 2.7, TOPO = 24, NO_DUTO = 4;
const YS = [0, -PASSO, PASSO, -2 * PASSO, TOPO];
const FUNDO = -2 * PASSO; // piso mais baixo
const yDo = (andar) => YS[andar] ?? 0;
const andarDe = (y) => (y > 14 ? NO_DUTO : [2, 0, 1, 3][Math.max(0, Math.min(3, Math.round(1 - y / PASSO)))]);
const ORDEM = [2, 0, 1, 3], NOME_ANDAR = [];
// mapa ligado agora. id 0 = nave clássica, 1 = nave grande; x = até onde vai para os lados; fim = andar mais baixo
const MAPA = { id: 0, x: 19, fim: 3 }, NAVE_GRANDE = 6, mapaDe = (a) => (a === NAVE_GRANDE ? 1 : 0); // 'a' da partida: 2 ou 4 andares da nave clássica, ou 6 = nave grande
const abertos = new Set([0, 1, 2, 3]); // na nave de 2 andares, só 0 e 1
const acima = (a) => { const v = ORDEM[ORDEM.indexOf(a) - 1]; return abertos.has(v) ? v : null; };
const abaixo = (a) => { const v = ORDEM[ORDEM.indexOf(a) + 1]; return abertos.has(v) ? v : null; };
function abrirAndares(n) { usarMapa(mapaDe(n)); abertos.clear(); for (const a of MAPA.id ? [0, 1, 2] : n > 2 ? [0, 1, 2, 3] : [0, 1]) abertos.add(a); areas.clear(); malhas.clear(); }

const E = (id, nome, andar, x0, x1, z0, z1, cor, luz = 1, piso = '') => ({ id, nome, andar, x0, x1, z0, z1, cor, luz, piso, sala: !!nome });
const ESPACOS = [], porId = {}, PASSAGENS = [], PORTAS = [], ESCADAS = [], GRADES = [], vizinhos = []; // sempre os do mapa ligado
const POCO = (l) => l.map((a) => ({ ...E(`el${a}`, '', a, 3.6, 7.6, 10.6, 14.6, '#12a3a8', .95), elev: true })); // elevador: mesmo lugar em todo mapa
const SALAS_1 = [
  // andar de cima
  E('ref', 'Refeitório', 0, -7, 7, -7, 7, '#12a3a8'),
  E('pon', 'Ponte', 0, -8, 8, -25.3, -15.3, '#2f6fd0', .92),
  E('med', 'Sala da medicina', 0, -18, -8, -12.3, -2.3, '#2f9e63', 1.12),
  E('lab', 'Laboratório', 0, 8, 18, -12.3, -2.3, '#8a4fd0'),
  E('seg', 'Segurança', 0, -18, -8, 2.3, 11.3, '#56646c', .72),
  E('oxi', 'Oxigênio', 0, 8, 18, 2.3, 11.3, '#3aa0dd', 1.05),
  E('cn', '', 0, -2, 2, -15, -7.3, '#12a3a8'),
  E('co', '', 0, -19, -7.3, -2, 2, '#12a3a8'),
  E('cl', '', 0, 7.3, 19, -2, 2, '#12a3a8'),
  E('cs', '', 0, -7.7, 7.7, 7.3, 10.3, '#12a3a8'),
  E('pri', 'Prisão', 0, -7, 3, 10.6, 16.6, '#c23b30', 1.05), // gravidade zero, só com um vidro para o corredor
  E('lm', '', 0, -7.7, -2.3, -12.3, -9.3, '#12a3a8'),
  E('ll', '', 0, 2.3, 7.7, -12.3, -9.3, '#12a3a8'),
  // andar de baixo
  E('maq', 'Sala de máquinas', 1, -8, 8, -7, 7, '#e0672a', .5, 'metal'),
  E('rea', 'Reator', 1, -18, -8, -13.3, -2.3, '#4fc04a', .68, 'metal'),
  E('dep', 'Depósito', 1, 8, 18, -13.3, -2.3, '#b98234', .85, 'metal'),
  E('ele', 'Elétrica', 1, -18, -8, 2.3, 11.3, '#e8b820', .7, 'metal'),
  E('lim', 'Quarto de limpeza', 1, 8, 18, 2.3, 11.3, '#35b7b0', .95),
  E('bo', '', 1, -19, -8.3, -2, 2, '#e0672a', .7, 'metal'),
  E('bl', '', 1, 8.3, 19, -2, 2, '#e0672a', .7, 'metal'),
  E('bn', '', 1, -7.7, 7.7, -13.3, -10.3, '#e0672a', .7, 'metal'),
  E('bm', '', 1, -2, 2, -10, -7.3, '#e0672a', .7, 'metal'),
  E('bs', '', 1, -7.7, 7.7, 7.3, 10.3, '#e0672a', .7, 'metal'),
  // topo
  E('obs', 'Observatório', 2, -8, 8, -14.3, -2.3, '#4a63d8', .8),
  E('dor', 'Dormitório', 2, -18, -8.3, -12.3, -2.3, '#7f6bd6', .78),
  E('est', 'Estufa', 2, 8.3, 18, -12.3, -2.3, '#4fae3c', 1.12),
  E('tre', 'Sala de treino', 2, -15, -1, 2.3, 11.3, '#e0543a'),
  E('tc', '', 2, -19, 19, -2, 2, '#4a63d8'),
  E('ts', '', 2, 3.2, 7.9, 2.3, 10.3, '#4a63d8'),
  E('tl', '', 2, -.7, 2.9, 6, 9.2, '#4a63d8'),
  // porão
  E('han', 'Hangar', 3, -8, 8, -17.3, -2.3, '#d8a02a', .85, 'metal'),
  E('tan', 'Tanques de água', 3, -18, -8.3, -12.3, -2.3, '#2f8fd0', .72, 'metal'),
  E('bat', 'Baterias', 3, 8.3, 18, -12.3, -2.3, '#8fc03a', .68, 'metal'),
  E('rec', 'Reciclagem', 3, -15, -1, 2.3, 11.3, '#3aa86a', .85, 'metal'),
  E('pc', '', 3, -19, 19, -2, 2, '#d8a02a', .65, 'metal'),
  E('ps', '', 3, 3.2, 7.9, 2.3, 10.3, '#d8a02a', .65, 'metal'),
  E('pl', '', 3, -.7, 2.9, 6, 9.2, '#d8a02a', .65, 'metal'),
  // poço do elevador, um trecho por andar
  ...POCO([2, 0, 1, 3]),
];

// passagem entre dois espaços vizinhos; c = centro do vão ao longo da parede
const ligar = (salas) => (a, b, c, porta = true) => {
  const A = salas[a], B = salas[b];
  // eixo 'z': atravessa andando em z; eixo 'x': atravessa andando em x
  const eixo = Math.abs(A.z1 - B.z0) < .4 || Math.abs(B.z1 - A.z0) < .4 ? 'z' : 'x';
  const w = eixo === 'z' ? (Math.abs(A.z1 - B.z0) < .4 ? (A.z1 + B.z0) / 2 : (B.z1 + A.z0) / 2) : (Math.abs(A.x1 - B.x0) < .4 ? (A.x1 + B.x0) / 2 : (B.x1 + A.x0) / 2);
  return { a, b, eixo, c, w, porta, andar: A.andar, x: eixo === 'z' ? c : w, z: eixo === 'z' ? w : c, n: 0, abertura: 1 };
};
const PASSA_1 = (P) => [
  P('ref', 'cn', 0), P('ref', 'co', 0), P('ref', 'cl', 0), P('ref', 'cs', 0), P('cn', 'pon', 0),
  P('co', 'med', -12.5), P('co', 'seg', -12.5), P('cl', 'lab', 12.5), P('cl', 'oxi', 12.5),
  P('med', 'lm', -10.8, false), P('lm', 'cn', -10.8, false), P('lab', 'll', -10.8, false), P('ll', 'cn', -10.8, false),
  P('seg', 'cs', 8.8, false), P('oxi', 'cs', 8.8, false),
  P('maq', 'bo', 0), P('maq', 'bl', 0), P('maq', 'bm', 0), P('maq', 'bs', 0), P('bm', 'bn', 0, false),
  P('bo', 'rea', -12.5), P('bl', 'dep', 12.5), P('bo', 'ele', -12.5), P('bl', 'lim', 12.5),
  P('rea', 'bn', -11.8, false), P('dep', 'bn', -11.8, false), P('ele', 'bs', 8.8, false), P('lim', 'bs', 8.8, false),
  P('tc', 'obs', 0), P('tc', 'dor', -13), P('tc', 'est', 13), P('tc', 'tre', -8), P('tc', 'ts', 5.55, false), P('obs', 'dor', -8, false), P('obs', 'est', -8, false), P('tre', 'tl', 7.6, false), P('tl', 'ts', 7.6, false),
  P('pc', 'han', 0), P('pc', 'tan', -13), P('pc', 'bat', 13), P('pc', 'rec', -8), P('pc', 'ps', 5.55, false), P('han', 'tan', -8, false), P('han', 'bat', -8, false), P('rec', 'pl', 7.6, false), P('pl', 'ps', 7.6, false),
];
// n par = aberta. Cada toque no painel soma 1, e vale sempre o maior número.
const aberta = (p) => (p.elev ? elevador.parado && elevador.para === p.andar : !p.porta || p.n % 2 === 0);
// Elevador: n conta as viagens; todos animam a mesma viagem a partir de n, de e para
const CABINE = { x0: 3.6, x1: 7.6, z0: 10.6, z1: 14.6, x: 5.6, z: 12.6 };
const elevador = { n: 0, de: 0, para: 0, t: 99, y: 0, parado: true };
const FECHA = .7, POR_ANDAR = 2.4;
const naCabine = (x, z) => x > CABINE.x0 && x < CABINE.x1 && z > CABINE.z0 - .05 && z < CABINE.z1;
function viajar(n, de, para, pronto = false) { Object.assign(elevador, { n, de, para, t: pronto ? 99 : 0, parado: pronto }); if (pronto) elevador.y = yDo(para); }
function passoElevador(dt) { // devolve true enquanto a cabine se move
  const e = elevador; if (e.parado) return false;
  e.t += dt; const d = Math.abs(ORDEM.indexOf(e.de) - ORDEM.indexOf(e.para)) * POR_ANDAR, k = Math.max(0, Math.min(1, (e.t - FECHA) / Math.max(.01, d))), s = k * k * (3 - 2 * k);
  e.y = yDo(e.de) + (yDo(e.para) - yDo(e.de)) * s; if (k >= 1) { e.parado = true; e.y = yDo(e.para); }
  return true;
}
const passa = (p) => !p.porta || p.abertura > .25;

// escadas de mão: um poço em cada ponta, que passa por todos os andares.
// x do degrau, xs de quem sobe, xf de chegada; furo no piso de cada andar que tem outro embaixo
const ESCADAS_1 = [
  { x: -18.75, xs: -18.15, xf: -16.4, z: 0, rumo: -Math.PI / 2, pisos: ['co', 'bo', 'tc', 'pc'], furo: { x0: -19, x1: -17.05, z0: -.95, z1: .95 } },
  { x: 18.75, xs: 18.15, xf: 16.4, z: 0, rumo: Math.PI / 2, pisos: ['cl', 'bl', 'tc', 'pc'], furo: { x0: 17.05, x1: 19, z0: -.95, z1: .95 } },
];
const escadaPerto = (x, z, raio = 2.5) => ESCADAS.find((e) => Math.hypot(e.xs - x, e.z - z) < raio);

// Dutos: uma rede só, com uma grade em cada sala.
// Grade: posição na parede e n = direção para dentro da sala; p = onde ela fica na rede e o = lado de fora ali.
const G = (e, x, z, nx, nz, px, pz, ox, oz) => ({ e, x, z, nx, nz, p: [px, pz], o: [ox, oz], rumo: Math.atan2(-nx, -nz) });
const GRADES_1 = [
  G('pon', -4.6, -15.3, 0, -1, -3.6, -15.5, 0, -1), G('ref', -4.6, -7, 0, 1, -3.6, -6.4, 0, 1),
  G('med', -8, -7.4, -1, 0, -9.6, -7.2, -1, 0), G('seg', -8, 6.05, -1, 0, -9.6, 5.4, -1, 0),
  G('lab', 8, -7.4, 1, 0, 9.6, -7.2, 1, 0), G('oxi', 8, 6.05, 1, 0, 9.6, 5.4, 1, 0),
  G('rea', -8, -8.9, -1, 0, -11.5, -10.6, -1, 0), G('dep', 8, -8.2, 1, 0, 11.5, -10.6, 1, 0),
  G('maq', 5.4, -7, 0, 1, 3, -6.4, 0, 1),
  G('ele', -8, 6.1, -1, 0, -11.5, 9.4, -1, 0), G('lim', 12.6, 11.3, 0, -1, 11.5, 9.4, 1, 0),
  G('obs', -5, -2.3, 0, -1, -6, 12, 0, -1), G('dor', -13, -12.3, 0, 1, -11.5, 14.2, -1, 0), G('est', 13, -12.3, 0, 1, 11.5, 14.2, 1, 0), G('tre', -8, 11.3, 0, -1, 6, 12, 0, -1),
  G('han', 5, -2.3, 0, -1, -6, 21.4, 0, 1), G('tan', -13, -12.3, 0, 1, -11.5, 19, -1, 0), G('bat', 13, -12.3, 0, 1, 11.5, 19, 1, 0), G('rec', -8, 11.3, 0, -1, 6, 21.4, 0, 1),
];
const LARGO = .85, R = (x0, z0, x1, z1) => ({ x0: x0 - LARGO, x1: x1 + LARGO, z0: z0 - LARGO, z1: z1 + LARGO });
const DUTO = { id: 'duto', nome: 'Duto', sala: true, luz: .85, cor: '#d9660a', andar: NO_DUTO, duto: true, ret: [
  R(-3.6, -15.5, -3.6, -6.4), R(-11.5, -10.6, 11.5, -10.6), R(-6.4, -10.6, -6.4, 9.4), R(6.4, -10.6, 6.4, 9.4),
  R(-9.6, -7.2, -6.4, -7.2), R(-9.6, 5.4, -6.4, 5.4), R(6.4, -7.2, 9.6, -7.2), R(6.4, 5.4, 9.6, 5.4),
  R(3, -10.6, 3, -6.4), R(-11.5, 9.4, 11.5, 9.4),
  // ala que leva ao topo e ao porão; fechada na nave de 2 andares
  ...[R(0, 9.4, 0, 19), R(-11.5, 14.2, 11.5, 14.2), R(-11.5, 19, 11.5, 19), R(-6, 12, -6, 14.2), R(6, 12, 6, 14.2), R(-6, 19, -6, 21.4), R(6, 19, 6, 21.4)].map((r) => ({ ...r, ala: true })),
] };
const maisPerto = (l, dist, raio) => { let m = null, d = raio; for (const g of l) { const q = dist(g); if (q < d) { d = q; m = g; } } return m; };
const gradePerto = (x, z, andar, raio = 1.75) => maisPerto(GRADES.filter((g) => porId[g.e].andar === andar), (g) => Math.hypot(g.x + g.nx * .7 - x, g.z + g.nz * .7 - z), raio);
const saidaPerto = (x, z, raio = 1.5) => maisPerto(GRADES.filter((g) => abertos.has(porId[g.e].andar)), (g) => Math.hypot(g.p[0] - x, g.p[1] - z), raio);


let solidos = [[], [], [], [], []];
const carro = { x: -5.2, z: 4.7, r: .72, andar: 0 }; // o carrinho anda, então o lugar dele muda
function carroNoAndar(a) { if (a === carro.andar) return; const l = solidos[carro.andar]; l.splice(l.indexOf(carro), 1); carro.andar = a; solidos[a].push(carro); }
let soltas = []; // caixas que as pessoas mudam de lugar. andar -1 = no colo ou no carrinho
function porSolta(i, andar, x, z) {
  const c = soltas[i] ??= { andar: -1 }; if (c.andar === andar && c.x === x && c.z === z) return;
  if (c.andar >= 0) { const l = solidos[c.andar]; l.splice(l.indexOf(c), 1); malhas.delete(c.andar); }
  Object.assign(c, { andar, x, z, x0: x - .52, x1: x + .52, z0: z - .52, z1: z + .52 }); delete c.x_; if (andar >= 0) { solidos[andar].push(c); malhas.delete(andar); }
}
const redondo = (andar, x, z, r) => solidos[andar].push({ x, z, r });
const caixa = (andar, x, z, lx, lz = lx) => solidos[andar].push({ x0: x - lx / 2, x1: x + lx / 2, z0: z - lz / 2, z1: z + lz / 2 });

function espacoEm(x, z, andar, folga = 0) {
  if (andar === NO_DUTO) return DUTO;
  let m = null, d = 1e9;
  for (const e of ESPACOS) {
    if (e.andar !== andar) continue;
    const q = Math.hypot(Math.max(e.x0 - x, 0, x - e.x1), Math.max(e.z0 - z, 0, z - e.z1));
    if (q < d) { d = q; m = e; }
  }
  return d <= folga ? m : null;
}
let areas = new Map(); // raio -> retângulos onde o centro pode ficar
function area(raio) {
  if (!areas.has(raio)) areas.set(raio, [0, 1, 2, 3, 4].map((andar) => ({
    salas: (andar === NO_DUTO ? DUTO.ret.filter((r) => !r.ala || abertos.has(2)) : ESPACOS.filter((e) => e.andar === andar)).map((e) => ({ x0: e.x0 + raio, x1: e.x1 - raio, z0: e.z0 + raio, z1: e.z1 - raio })),
    vaos: PASSAGENS.filter((p) => p.andar === andar).map((p) => {
      const m = (p.m ?? VAO) - raio, f = .15 + raio + .02;
      return p.eixo === 'z' ? { p, x0: p.c - m, x1: p.c + m, z0: p.w - f, z1: p.w + f } : { p, x0: p.w - f, x1: p.w + f, z0: p.c - m, z1: p.c + m };
    }),
  })));
  return areas.get(raio);
}
// mantém p = {x, z} dentro do espaço livre: desliza na parede e contorna objetos
function colidir(p, raio, andar, menos = null, livreDePortas = false) {
  const { salas, vaos } = area(raio)[andar];
  const prender = () => {
    let bx = p.x, bz = p.z, d = 1e9;
    for (const l of [salas, vaos]) for (const r of l) {
      if (r.p && (r.p.vidro || (!livreDePortas && !passa(r.p)))) continue;
      const x = Math.max(r.x0, Math.min(p.x, r.x1)), z = Math.max(r.z0, Math.min(p.z, r.z1)), q = (x - p.x) ** 2 + (z - p.z) ** 2;
      if (q < 1e-9) return;
      if (q < d) { d = q; bx = x; bz = z; }
    }
    p.x = bx; p.z = bz;
  };
  prender();
  for (let k = 0; k < 2; k++) {
    let mexeu = false;
    for (const s of solidos[andar]) {
      if (s === menos) continue;
      if (s.r !== undefined) {
        const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), m = s.r + raio;
        if (d < m && d > 1e-5) { p.x = s.x + dx / d * m; p.z = s.z + dz / d * m; mexeu = true; }
        continue;
      }
      const cx = Math.max(s.x0, Math.min(p.x, s.x1)), cz = Math.max(s.z0, Math.min(p.z, s.z1)), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d >= raio) continue;
      mexeu = true;
      if (d > 1e-5) { p.x = cx + dx / d * raio; p.z = cz + dz / d * raio; continue; }
      const l = [p.x - s.x0, s.x1 - p.x, p.z - s.z0, s.z1 - p.z], i = l.indexOf(Math.min(...l));
      if (i === 0) p.x = s.x0 - raio; else if (i === 1) p.x = s.x1 + raio; else if (i === 2) p.z = s.z0 - raio; else p.z = s.z1 + raio;
    }
    if (mexeu) prender(); else break;
  }
}
// ponto livre para câmera e linha de visão; y é a altura acima do piso do andar
function livre(x, y, z, andar) {
  if (y > ALTURA - .15 || y < .15) return false;
  const { salas, vaos } = area(.22)[andar];
  for (const r of salas) if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return true;
  for (const r of vaos) if ((passa(r.p) || r.p.elev) && (r.p.vidro ? y > r.p.y0 && y < r.p.y1 : y < ALTO_PORTA - .1) && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return true;
  return false;
}
function linha(a, b, andarA, andarB = andarA) {
  if (andarA !== andarB) return false;
  const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / .25);
  for (let i = 1; i < n; i++) if (!livre(a.x + (b.x - a.x) * i / n, 1.5, a.z + (b.z - a.z) * i / n, andarA)) return false;
  return true;
}
// espaços que podem aparecer daqui, olhando pelas passagens abertas
function alcance(e, passos) {
  const v = new Set([e]); let borda = e.duto ? [] : [e];
  for (let k = 0; k < passos; k++) {
    const nova = [];
    for (const q of borda) for (const [w, p] of vizinhos[q.i]) if (!v.has(w) && (!p.porta || p.elev || p.abertura > .02)) { v.add(w); nova.push(w); }
    borda = nova;
  }
  return v;
}
// caminho de um ponto a outro: lista de {x,z} e de {escada, desce}, com {porta} antes de cada porta
function rota(de, para) {
  const A = espacoEm(de.x, de.z, de.andar, 2), B = espacoEm(para.x, para.z, para.andar, 2);
  if (!A || !B) return [];
  const antes = new Map([[A, null]]), fila = [A];
  while (fila.length) {
    const e = fila.shift(); if (e === B) break;
    const l = vizinhos[e.i].filter(([, p]) => !p.vidro && !p.elev).map(([w, p]) => [w, { p }]);
    ESCADAS.forEach((s, i) => { if (s.pisos[e.andar] === e.id) for (const a of [acima(e.andar), abaixo(e.andar)]) if (a !== null) l.push([porId[s.pisos[a]], { escada: i, para: a }]); });
    l.sort(() => Math.random() - .5);
    for (const [w, via] of l) if (!antes.has(w)) { antes.set(w, { e, via }); fila.push(w); }
  }
  if (!antes.has(B)) return [];
  const r = [{ x: para.x, z: para.z }];
  for (let e = B; antes.get(e); e = antes.get(e).e) {
    const { e: o, via } = antes.get(e);
    if (via.p) {
      const p = via.p, s = (p.eixo === 'z' ? (o.z0 + o.z1) / 2 < p.w : (o.x0 + o.x1) / 2 < p.w) ? -1 : 1, q = (k) => (p.eixo === 'z' ? { x: p.x, z: p.w + s * k } : { x: p.w + s * k, z: p.z });
      r.unshift(q(-1)); if (p.porta) r.unshift({ porta: p.i }); r.unshift(q(1.1));
    } else { const s = ESCADAS[via.escada]; r.unshift({ escada: via.escada, para: via.para }); r.unshift({ x: s.xf, z: s.z }); }
  }
  return r;
}

// ---------- GPS: malha de cada andar e menor caminho, passando pelas portas, escadas e elevador
const C = .4, X0 = -25.8, Z0 = -25.8, NX = 130, NZ = 108; let malhas = new Map();
function malha(andar) { // 0 = parede ou objeto, 1 = apertado, 2 = folgado
  if (!malhas.has(andar)) {
    const m = new Uint8Array(NX * NZ), cabe = (x, z, r) => { const p = { x, z }; colidir(p, r, andar, carro, true); return Math.abs(p.x - x) + Math.abs(p.z - z) < .03; };
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * C, z = Z0 + j * C; if (espacoEm(x, z, andar, .3) && !espacoEm(x, z, andar, .3).fechada && cabe(x, z, .5)) m[j * NX + i] = cabe(x, z, .95) ? 2 : 1; }
    // descarta bolsões isolados (dentro de um móvel, por exemplo), de onde não dá para sair
    const g = new Int32Array(NX * NZ); let n = 0; const tam = [0];
    for (let k = 0; k < m.length; k++) { if (!m[k] || g[k]) continue; n++; tam[n] = 0; const f = [k]; g[k] = n; while (f.length) { const q = f.pop(); tam[n]++; for (const v of [q - 1, q + 1, q - NX, q + NX]) if (m[v] && !g[v]) { g[v] = n; f.push(v); } } }
    const maior = Math.max(...tam); for (let k = 0; k < m.length; k++) if (m[k] && tam[g[k]] < Math.min(80, maior)) m[k] = 0;
    malhas.set(andar, m);
  }
  return malhas.get(andar);
}
const celula = (x, z, andar) => { // célula livre mais próxima
  const m = malha(andar), i0 = Math.round((x - X0) / C), j0 = Math.round((z - Z0) / C); let b = -1, d = 1e9;
  for (let r = 0; r < 9 && (b < 0 || r * r <= d); r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= NX || j >= NZ || !m[j * NX + i] || Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const q = (i - i0) ** 2 + (j - j0) ** 2; if (q < d) { d = q; b = j * NX + i; } }
  return b;
};
// devolve { pontos: [{x, z, andar, via}], dist }; via = 'escada' ou 'elevador' quando o próximo ponto é outro andar
function caminho(de, para, { carrinho = false, semLuz = false } = {}) {
  const T = NX * NZ, a = celula(de.x, de.z, de.andar), b = celula(para.x, para.z, para.andar); if (a < 0 || b < 0 || !abertos.has(de.andar) || !abertos.has(para.andar)) return null;
  const ini = de.andar * T + a, fim = para.andar * T + b, g = new Float32Array(T * 4).fill(1e9), veio = new Int32Array(T * 4).fill(-1), h = [], nivel = (n) => ORDEM.indexOf(n), alvoI = b % NX, alvoJ = (b / NX) | 0;
  const est = (n) => { const q = n % T; return Math.hypot(q % NX - alvoI, ((q / NX) | 0) - alvoJ) * C * .95 + Math.abs(nivel((n / T) | 0) - nivel(para.andar)) * 3; };
  const poe = (n, f) => { let i = h.length; h.push([f, n]); while (i) { const p = (i - 1) >> 1; if (h[p][0] <= f) break; h[i] = h[p]; i = p; } h[i] = [f, n]; };
  const tira = () => { const t = h[0], u = h.pop(); if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= u[0]) break; h[i] = h[c]; i = c; } h[i] = u; } return t; };
  const saltos = new Map(), liga = (x, z, via, preco) => { const c = ORDEM.map((n) => (abertos.has(n) ? n * T + celula(x, z, n) : -1)); c.forEach((n, i) => { if (n < 0) return; if (!saltos.has(n)) saltos.set(n, []); c.forEach((m, j) => { if (m >= 0 && i !== j && (via === 'elevador' || Math.abs(i - j) === 1)) saltos.get(n).push([m, preco(Math.abs(i - j)), via]); }); }); };
  if (!carrinho) for (const s of ESCADAS) liga(s.xf, s.z, 'escada', () => 9); if (!semLuz) liga(CABINE.x, CABINE.z, 'elevador', (k) => 9 + k * 4);
  const feito = new Uint8Array(T * 4); g[ini] = 0; poe(ini, est(ini));
  while (h.length) {
    const [, n] = tira(); if (feito[n]) continue; feito[n] = 1; if (n === fim) break;
    const an = (n / T) | 0, q = n % T, i = q % NX, j = (q / NX) | 0, m = malha(an);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const x = i + di, z = j + dj; if (x < 0 || z < 0 || x >= NX || z >= NZ) continue;
      const k = z * NX + x, v = m[k]; if (!v || (di && dj && (!m[j * NX + x] || !m[z * NX + i]))) continue;
      const o = an * T + k, c = g[n] + (di && dj ? 1.414 : 1) * C * (v === 2 ? 1 : 1.7); if (c < g[o]) { g[o] = c; veio[o] = n; poe(o, c + est(o)); }
    }
    for (const [o, c] of saltos.get(n) ?? []) if (g[n] + c < g[o]) { g[o] = g[n] + c; veio[o] = n; poe(o, g[o] + est(o)); }
  }
  if (!feito[fim]) return null;
  const l = []; for (let n = fim; n >= 0; n = veio[n]) { const q = n % T; l.push({ x: X0 + (q % NX) * C, z: Z0 + ((q / NX) | 0) * C, andar: (n / T) | 0 }); } l.reverse();
  l.forEach((p, i) => { if (l[i + 1] && l[i + 1].andar !== p.andar) p.via = naCabine(p.x, p.z) ? 'elevador' : 'escada'; });
  // alisa as quinas da malha
  const r = l.map((p, i) => { if (p.via || l[i - 1]?.via || !i || i === l.length - 1) return p; let x = 0, z = 0, c = 0; for (let k = -2; k <= 2; k++) { const q = l[i + k]; if (q && q.andar === p.andar) { x += q.x; z += q.z; c++; } } return { x: x / c, z: z / c, andar: p.andar }; });
  let dist = 0; for (let i = 1; i < r.length; i++) if (r[i].andar === r[i - 1].andar) dist += Math.hypot(r[i].x - r[i - 1].x, r[i].z - r[i - 1].z);
  return { pontos: r, dist };
}

// ---------- nave grande: três andares, com corredor em volta do refeitório
const SALAS_2 = [
  // andar do meio
  E('ref', 'Refeitório', 0, -9, 9, -6.5, 6.5, '#d9a441'),
  E('med', 'Enfermaria', 0, -25, -13.6, -13.3, -2.3, '#3fa877', 1.1),
  E('lab', 'Laboratório', 0, 13.6, 25, -13.3, -2.3, '#9a63d8'),
  E('seg', 'Segurança', 0, -25, -13.6, 2.3, 13.3, '#7d8a96', .75),
  E('est', 'Estufa', 0, 13.6, 25, 2.3, 13.3, '#5cae45', 1.12),
  E('pri', 'Prisão', 0, -7, 3, 10.6, 16.6, '#c23b30', 1.05),
  E('cn', '', 0, -13.3, 13.3, -10.3, -6.8, '#d9a441'),
  E('cs', '', 0, -13.3, 13.3, 6.8, 10.3, '#d9a441'),
  E('co', '', 0, -13.3, -9.3, -6.5, 6.5, '#d9a441'),
  E('cl', '', 0, 9.3, 13.3, -6.5, 6.5, '#d9a441'),
  E('ow', '', 0, -25, -13.6, -2, 2, '#d9a441'),
  E('oe', '', 0, 13.6, 25, -2, 2, '#d9a441'),
  // andar de cima
  E('pon', 'Ponte', 2, -13, 13, -22.3, -2.3, '#3f7fe0', .95),
  E('mps', 'Sala de mapas', 2, -25, -13.3, -14.3, -2.3, '#38a7c9', .82),
  E('tre', 'Sala de treino', 2, 13.3, 25, -14.3, -2.3, '#e0643f'),
  E('obs', 'Observatório', 2, -17, 2.9, 2.3, 13.3, '#5b72e0', .8),
  E('dor', 'Alojamento', 2, 8.2, 22, 2.3, 13.3, '#8f7ae0', .8),
  E('tc', '', 2, -25, 25, -2, 2, '#d9a441'),
  E('ts', '', 2, 3.2, 7.9, 2.3, 10.3, '#d9a441'),
  // andar de baixo
  E('han', 'Hangar', 1, -10, 10, -22.3, -2.3, '#e0a63a', .9, 'metal'),
  E('maq', 'Sala dos motores', 1, 10.3, 25, -12.3, -2.3, '#e0672a', .6, 'metal'),
  E('rea', 'Reator', 1, 10.3, 22, -22.3, -12.6, '#4fc04a', .7, 'metal'),
  E('dep', 'Depósito', 1, -25, -10.3, -12.3, -2.3, '#b98234', .85, 'metal'),
  E('ele', 'Elétrica', 1, -22, -10.3, -22.3, -12.6, '#e8b820', .72, 'metal'),
  E('oxi', 'Oxigênio', 1, -7.5, 2.9, 2.3, 11.3, '#3aa0dd', 1.02),
  E('rec', 'Reciclagem', 1, -16.5, -7.8, 2.3, 11.3, '#3aa86a', .85, 'metal'),
  E('tan', 'Tanques de água', 1, -25, -16.8, 2.3, 11.3, '#2f8fd0', .74, 'metal'),
  E('lim', 'Quarto de limpeza', 1, 8, 18, 2.3, 11.3, '#35b7b0', .95),
  E('bat', 'Baterias', 1, 18.3, 25, 2.3, 11.3, '#8fc03a', .7, 'metal'),
  E('bc', '', 1, -25, 25, -2, 2, '#e0a63a', .7, 'metal'),
  E('bs', '', 1, 3.2, 7.7, 2.3, 10.3, '#e0a63a', .7, 'metal'),
  ...POCO([2, 0, 1]),
];
const PASSA_2 = (P) => [
  P('ref', 'cn', 0), P('ref', 'cs', 0), P('ref', 'co', 0), P('ref', 'cl', 0),
  P('cn', 'co', -11.3, false), P('cn', 'cl', 11.3, false), P('cs', 'co', -11.3, false), P('cs', 'cl', 11.3, false), P('co', 'ow', 0, false), P('cl', 'oe', 0, false),
  P('ow', 'med', -19), P('cn', 'med', -8.55), P('ow', 'seg', -19), P('cs', 'seg', 8.55), P('oe', 'lab', 19), P('cn', 'lab', -8.55), P('oe', 'est', 19), P('cs', 'est', 8.55),
  P('tc', 'pon', -6), P('tc', 'pon', 6), P('tc', 'mps', -19), P('pon', 'mps', -8), P('tc', 'tre', 19), P('pon', 'tre', -8), P('tc', 'obs', -7), P('obs', 'ts', 6), P('tc', 'ts', 5.55, false), P('ts', 'dor', 6), P('tc', 'dor', 15),
  P('bc', 'han', -5), P('bc', 'han', 5), P('bc', 'maq', 17), P('han', 'maq', -7), P('maq', 'rea', 16), P('han', 'rea', -17), P('bc', 'dep', -17), P('han', 'dep', -7), P('dep', 'ele', -16), P('han', 'ele', -17),
  P('bc', 'oxi', -4), P('oxi', 'bs', 6), P('bc', 'rec', -12), P('rec', 'oxi', 4.6), P('bc', 'tan', -21), P('tan', 'rec', 4.6, false), P('bc', 'bs', 5.45, false), P('bc', 'lim', 12.5), P('bs', 'lim', 6, false), P('bc', 'bat', 21.5),
];
const ESCADAS_2 = [
  { x: -24.75, xs: -24.15, xf: -22.4, z: 0, rumo: -Math.PI / 2, pisos: ['ow', 'bc', 'tc'], furo: { x0: -25, x1: -23.05, z0: -.95, z1: .95 } },
  { x: 24.75, xs: 24.15, xf: 22.4, z: 0, rumo: Math.PI / 2, pisos: ['oe', 'bc', 'tc'], furo: { x0: 23.05, x1: 25, z0: -.95, z1: .95 } },
];
// a rede de dutos por dentro é a mesma: muda só a sala de cada saída
const GRADES_2 = [['pon', -10, -2.3, 0, -1], ['ref', -5, -6.5, 0, 1], ['med', -18.5, -13.3, 0, 1], ['seg', -16, 13.3, 0, -1], ['lab', 16, -13.3, 0, 1], ['est', 16, 13.3, 0, -1], ['ele', -22, -20, 1, 0], ['rea', 22, -20, -1, 0], ['han', 0, -2.3, 0, -1], ['dep', -25, -9, 1, 0], ['lim', 12.6, 11.3, 0, -1],
  ['obs', -12, 13.3, 0, -1], ['mps', -25, -11, 1, 0], ['tre', 25, -11, -1, 0], ['dor', 12, 13.3, 0, -1], ['oxi', -2, 11.3, 0, -1], ['tan', -25, 9.4, 1, 0], ['maq', 25, -9.6, -1, 0], ['rec', -14, 11.3, 0, -1]].map((q, i) => G(...q, ...GRADES_1[i].p, ...GRADES_1[i].o));

// ---------- os mapas prontos; usarMapa troca o conteúdo das listas, e quem as usa não percebe
const pronto = (info, salas, passa, escadas, grades) => {
  const id = Object.fromEntries(salas.map((e, i) => [e.id, Object.assign(e, { i })])), P = ligar(id), ps = passa(P);
  for (const [a, b] of info.elev) ps.push({ ...P(a, b, 5.6), elev: true, abertura: 0 });
  ps.push({ ...P('cs', 'pri', -2, false), vidro: true, m: 4.6, y0: .16, y1: 3.1 }); id.pri.fechada = true;
  const pt = ps.filter((p) => p.porta && !p.elev), vz = salas.map(() => []); pt.forEach((p, i) => { p.i = i; }); for (const p of ps) { vz[id[p.a].i].push([id[p.b], p]); vz[id[p.b].i].push([id[p.a], p]); } grades.forEach((g, i) => { g.i = i; });
  return { info, listas: [[ESPACOS, salas], [PASSAGENS, ps], [PORTAS, pt], [ESCADAS, escadas], [GRADES, grades], [vizinhos, vz], [NOME_ANDAR, info.nomes]], id, solidos: [[], [], [], [], []], soltas: [], areas: new Map(), malhas: new Map() };
};
const MAPAS = [
  pronto({ x: 19, fim: 3, nomes: ['Andar de cima', 'Andar de baixo', 'Topo', 'Porão'], elev: [['cs', 'el0'], ['bs', 'el1'], ['ts', 'el2'], ['ps', 'el3']] }, SALAS_1, PASSA_1, ESCADAS_1, GRADES_1),
  pronto({ x: 25, fim: 1, nomes: ['Andar do meio', 'Andar de baixo', 'Andar de cima'], elev: [['cs', 'el0'], ['bs', 'el1'], ['ts', 'el2']] }, SALAS_2, PASSA_2, ESCADAS_2, GRADES_2),
];
let ligado = null;
function usarMapa(k) {
  const m = MAPAS[k]; if (m === ligado) return; if (ligado) { const l = solidos[carro.andar]; l.splice(l.indexOf(carro), 1); } ligado = m;
  for (const [lista, nova] of m.listas) { lista.length = 0; lista.push(...nova); } for (const q in porId) delete porId[q]; Object.assign(porId, m.id); Object.assign(MAPA, { id: k, x: m.info.x, fim: m.info.fim });
  ({ solidos, soltas, areas, malhas } = m); carro.andar = 0; solidos[0].push(carro);
}
usarMapa(0);
// até onde vai cada andar, de norte a sul
const limites = (a) => { const l = ESPACOS.filter((e) => e.andar === a); return l.length ? [Math.min(...l.map((e) => e.z0)), Math.max(...l.map((e) => e.z1))] : [-14.5, 20.4]; };

return { PASSO, ALTURA, VAO, ALTO_PORTA, TOPO, NO_DUTO, FUNDO, yDo, andarDe, ORDEM, NOME_ANDAR, MAPA, NAVE_GRANDE, mapaDe, abertos, acima, abaixo, abrirAndares, ESPACOS, porId, PASSAGENS, PORTAS, ESCADAS, GRADES, vizinhos, aberta, CABINE, elevador, naCabine, viajar, passoElevador, passa, escadaPerto, DUTO, gradePerto, saidaPerto, carro, carroNoAndar, porSolta, redondo, caixa, espacoEm, colidir, livre, linha, alcance, rota, malha, caminho, usarMapa, limites };
}
export function criarMotor({ ausente = 120000, mapa = 0 } = {}) {
  const N = criarMapa(), DADOS = MAPAS[mapa] ?? MAPAS[0]; N.abrirAndares(mapa ? R.GRANDE : 4); const { tarefas: TAREFAS, laboratorio: LABORATORIO, consertos: CONSERTOS, musicas: MUSICAS, caixas: CAIXAS, extintores: EXTINTORES, vagas: VAGAS } = DADOS, AUSENTE = ausente;
  for (const [t, a, ...m] of DADOS.solidos) t === 'r' ? N.redondo(a, ...m) : N.caixa(a, ...m);
  const nave = { armarios: DADOS.armarios, radios: DADOS.radios, paineis: DADOS.paineis.map((p) => ({ ...p, porta: p.porta && { a: p.porta[0], b: p.porta[1] }, espaco: N.porId[p.espaco] })) };
  const outros = new Map(), eu = () => '#', jogador = { pos: { x: 0, y: -999, z: 0 }, rumo: 0, armario: null }, souDono = true; let enviado = '';
  const robos = VAGAS.map((z, i) => ({ i, id: `r${i}`, pos: { x: 16.45, y: N.yDo(1), z }, rumo: -Math.PI / 2, andar: 1, anim: 'Desativado', vezes: 0, ritmo: 1, tipo: 0, alvo: '', etapa: 0, t: 0, rota: null, k: 0, espera: 0 }));
  const quem = (id) => outros.get(id) ?? { nome: 'Alguém', cor: 'branco', animal: 'Guaxinim' }, ajustarBonecos = () => {}, tirarOutro = () => {};
  const ANIMAIS = [['Guaxinim', 'Guaxinim'], ['Pinguim', 'Pinguim'], ['Lemure', 'Lêmure'], ['Castor', 'Castor'], ['Ornitorrinco', 'Ornitorrinco'], ['Furao', 'Furão'], ['Tartaruga', 'Tartaruga'], ['Quati', 'Quati'], ['Lula', 'Polvo'], ['Texugo', 'Texugo'], ['Raposa', 'Raposa'], ['Tatu', 'Tatu'], ['Jacare', 'Crocodilo'], ['Macaco', 'Macaco'], ['Gremlin', 'Monstro Azul'], ['Goblin', 'Gato Alienígena'], ['Gosma', 'Gosma'], ['Coruja', 'Coruja'], ['Ciclope', 'B32'], ['Ferrugem', 'B52'], ['Anubis', 'Anúbis'], ['Soldado', 'Caçador Galáctico'], ['Ninja', 'Ninja'], ['Gnomo', 'Gnomo']];
  const RAIO = .55;
  const RAPIDEZ = () => J.o.vel / 100;
  const ANDAR = { vel: 1.75, ritmo: 1.75 / .75 };
  const CORRER = { vel: 3.6, ritmo: 1.38 };
  const difAng = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const carro = { v: 0, x: N.carro.x, z: N.carro.z, rumo: .6, q: '', y: 0 };
  const CABO = 2.093;
  const roboLivre = (r) => !r.tipo || (r.tipo === 5 && r.etapa === 1);
  const animarRobo = (r, a, ritmo = 1) => { if (r.anim !== a || r.ritmo !== ritmo) { if (r.anim !== a) r.vezes++; r.anim = a; r.ritmo = ritmo; } };
  const fazRobo = (r, etapa) => { r.etapa = etapa; r.t = 0; r.rota = null; };
  const largarCarga = (r) => { const q = { x: r.pos.x, z: r.pos.z }, b = atrasDoRobo(r); N.colidir(q, RAIO, r.andar); N.colidir(b, RAIO, r.andar); return R.largarSaco(R.soltar(J, r.id, arred(q.x), arred(q.z), r.andar), r.i, arred(b.x), arred(b.z), r.andar); };
  const aplicar = (Q) => { if (Q !== J) mudarPartida(Q); };
  const painelDa = (sala, dentro) => { const l = nave.paineis.filter((p) => !p.elev && (p.porta.a === sala || p.porta.b === sala)); return l.find((p) => (p.espaco.id === sala) === dentro) ?? l[0]; };
  function acharAlvo(r) {
  const e = N.porId[r.alvo], cx = (e.x0 + e.x1) / 2, cz = (e.z0 + e.z1) / 2, corpo_ = r.tipo === 4;
  const l = (corpo_ ? J.c.filter((c) => !c[7]).map((c) => ({ n: c[0], x: c[1], z: c[2], a: c[6] })) : J.g.filter((g) => g[5] === '' && !noAlto(g[2], g[3], g[4])).map((g) => ({ n: g[0], x: g[2], z: g[3], a: g[4] }))).filter((q) => q.a === e.andar)
    .map((q) => { const s = N.espacoEm(q.x, q.z, q.a, .6); return { ...q, s, d: (s === e ? 0 : 100) + Math.hypot(q.x - cx, q.z - cz) }; }).filter((q) => q.s === e || (q.s && !q.s.sala));
  return l.sort((a, b) => a.d - b.d)[0] ?? null;
}
  function destinoRobo(r) {
  if (r.etapa === 3) return { x: r.tipo === 4 ? 10.2 + r.i * 1.3 : 13.2, z: r.tipo === 4 ? 9.6 : 4.4 + r.i * 1.6, andar: 1 };
  if (r.tipo === 5) return { x: 14.4, z: VAGAS[r.i], andar: 1 };
  if (r.tipo === 6) { const p = pontoFogo(r.alvo); return { ...p, perto: 1.25, fogo: true }; }
  if (r.tipo < 3) { const p = painelDa(r.alvo, r.tipo === 1); return { x: p.x, z: p.z, andar: p.andar, rumo: p.olhar }; }
  const q = acharAlvo(r), e = N.porId[r.alvo]; return q ? { x: q.x, z: q.z, andar: q.a, n: q.n, perto: .95 } : { x: (e.x0 + e.x1) / 2, z: (e.z0 + e.z1) / 2, andar: e.andar };
}
  function roboAnda(r, d, vel, dt, anim, ritmo) {
  const p = r.pos, el_ = N.elevador, semLuz = J.x?.[1] === 'luz', chave = `${d.x.toFixed(1)} ${d.z.toFixed(1)} ${d.andar}`, para_ = () => { animarRobo(r, 'Parado'); return false; };
  if (r.espera > 0) { r.espera -= dt; return para_(); }
  if (!el_.parado && N.naCabine(p.x, p.z)) return para_();
  if (d.perto && r.andar === d.andar && Math.hypot(d.x - p.x, d.z - p.z) < d.perto) return true;
  if (!r.rota || r.chave !== chave) { const c = N.caminho({ x: p.x, z: p.z, andar: r.andar }, d, { carrinho: true }); if (!c) { r.espera = 2; return para_(); } r.rota = c.pontos; r.k = 0; r.chave = chave; }
  let q = r.rota[r.k]; if (!q) return true;
  if (q.andar !== r.andar) { r.rota = null; r.espera = .3; return para_(); }
  if (!N.naCabine(p.x, p.z) && r.rota.slice(r.k, r.k + 5).some((x) => N.naCabine(x.x, x.z)) && !(el_.parado && el_.para === r.andar)) { if (el_.parado && !semLuz) { N.viajar(el_.n + 1, el_.para, r.andar); enviado = ''; } return para_(); }
  const porta = N.PORTAS.find((x) => x.andar === r.andar && !N.aberta(x) && Math.hypot(x.x - p.x, x.z - p.z) < 1.7 && r.rota.slice(r.k, r.k + 9).some((y) => Math.hypot(y.x - x.x, y.z - x.z) < .6));
  if (porta) { r.abre = (r.abre ?? 1) - dt; if (r.abre <= 0) { delete r.abre; porta.n++; enviado = ''; r.espera = .5; } return para_(); }
  let falta = vel * dt;
  while (falta > 0) {
    q = r.rota[r.k]; if (!q) return true;
    const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz);
    if (l > .02) { const a = Math.atan2(dx, dz); r.rumo += difAng(r.rumo, a) * (1 - Math.exp(-dt * 7)); }
    if (l > falta) { p.x += dx / l * falta; p.z += dz / l * falta; break; }
    p.x = q.x; p.z = q.z; falta -= l;
    if (q.via) { // dentro da cabine: escolhe o andar e espera
      const alvo = r.rota[r.k + 1].andar; if (r.andar === alvo) { r.k++; continue; }
      if (el_.parado && !semLuz) { N.viajar(el_.n + 1, el_.para, alvo); enviado = ''; r.rota = null; } return para_();
    }
    r.k++;
  }
  animarRobo(r, anim, ritmo); return false;
}
  function mandarRobo(r, dt) {
  if (!r.tipo) return animarRobo(r, 'Desativado');
  if (J.f !== 'jogo' && J.f !== 'espera') return animarRobo(r, 'Parado');
  r.t += dt; const vira = (a) => { r.rumo += difAng(r.rumo, a) * (1 - Math.exp(-dt * 8)); };
  if (r.etapa === 0) { animarRobo(r, 'Ligar'); if (r.t > 2.8) fazRobo(r, 1); return; }
  if (r.etapa === 1) {
    if (r.t > 1 || r.dest?.chave !== r.tipo + r.alvo) { r.t = 0; r.dest = { ...destinoRobo(r), chave: r.tipo + r.alvo }; } // o alvo pode mudar no caminho
    if (roboAnda(r, r.dest, 1.55, dt, 'Andar', 1.5)) fazRobo(r, r.tipo === 5 ? 6 : 2);
    return;
  }
  if (r.etapa === 2) {
    const d = r.dest ?? (r.dest = destinoRobo(r)), some = r.tipo > 2 && r.tipo < 5 && (d.n === undefined || !(r.tipo === 4 ? J.c.some((c) => c[0] === d.n && c[7] !== 1) : J.g.some((g) => g[0] === d.n && (g[5] === '' || g[5] === r.id))));
    if (d.rumo !== undefined) vira(d.rumo); else if (d.n !== undefined || d.fogo) vira(Math.atan2(d.x - r.pos.x, d.z - r.pos.z));
    const voltar = () => { r.tipo = 5; r.dest = null; fazRobo(r, 1); };
    if (some) { animarRobo(r, 'Limpar_Chao'); if (r.t > 5.4) voltar(); return; } // nada para recolher: limpa o chão
    const [a, dura, quando] = [, ['Apagar_Luz', 1.9, 1.1], ['Fechar_Porta', 2.4, 1.4], ['Recolher_Item', 2.8, 1.4], ['Ensacar', 4, 3.4], , ['Botar_Fogo', 3.3, 2.4]][r.tipo]; animarRobo(r, a);
    if (r.t > quando && !r.feito) {
      r.feito = true;
      if (r.tipo === 6) aplicar(R.incendiar(J, r.alvo, arred(d.x), arred(d.z))); else if (r.tipo === 1) aplicar(R.apagar(J, r.alvo)); else if (r.tipo === 2) { for (const p of N.PORTAS) if ((p.a === r.alvo || p.b === r.alvo) && N.aberta(p)) p.n++; enviado = ''; }
      else aplicar(r.tipo === 3 ? R.recolher(J, r.id, d.n) : R.ensacar(J, d.n, r.i));
    }
    if (r.t > dura) { r.feito = false; if (r.tipo < 3 || r.tipo === 6) voltar(); else { r.dest = null; fazRobo(r, 3); } }
    return;
  }
  if (r.etapa === 3) {
    if (!(r.tipo === 4 ? R.sacoDe(J, r.i) : R.levando(J, r.id))) { r.tipo = 5; r.dest = null; return fazRobo(r, 1); } // a reunião levou embora
    if (roboAnda(r, destinoRobo(r), r.tipo === 4 ? 1.15 : 1.55, dt, r.tipo === 4 ? 'Arrastar_Saco' : 'Andar', r.tipo === 4 ? 1.1 : 1.5)) fazRobo(r, 4);
    return;
  }
  if (r.etapa === 4) { animarRobo(r, r.tipo === 4 ? 'Largar_Saco' : 'Recolher_Item'); if (r.t > 1.3) aplicar(largarCarga(r)); if (r.t > 2.2) { r.tipo = 5; r.dest = null; fazRobo(r, 1); } return; }
  if (r.etapa === 6) { const k = 1 - Math.exp(-dt * 3); vira(-Math.PI / 2); r.pos.x += (16.45 - r.pos.x) * k; r.pos.z += (VAGAS[r.i] - r.pos.z) * k; animarRobo(r, 'Andar', 1.2); if (r.t > 1.6) fazRobo(r, 5); return; }
  animarRobo(r, 'Desligar'); if (r.t > 1.7) { r.tipo = r.etapa = 0; r.alvo = ''; r.feito = false; r.dest = null; animarRobo(r, 'Desativado'); }
}
  const escondido = (id) => (id === eu() ? jogador.armario?.fase === 'dentro' : outros.get(id)?.armario > 0);
  const fogoDesde = new Map();
  const chamados = new Map();
  const pontosFogo = new Map();
  function pontoFogo(sala) { // lugar folgado, longe de móvel, porta e tarefa, o mais perto do meio
  if (!pontosFogo.has(sala)) {
    const e = N.porId[sala], cx = (e.x0 + e.x1) / 2, cz = (e.z0 + e.z1) / 2; let m = null, d = 1e9;
    for (const raio of [1.25, .8]) { if (m) break; for (let x = e.x0 + 1.6; x < e.x1 - 1.5; x += .4) for (let z = e.z0 + 1.6; z < e.z1 - 1.5; z += .4) { const q = { x, z }; N.colidir(q, raio, e.andar, N.carro, true); const k = Math.hypot(x - cx, z - cz) + (TAREFAS.some((t) => t.sala === sala && Math.hypot(t.x - x, t.z - z) < 1.8) ? 20 : 0); if (Math.hypot(q.x - x, q.z - z) < .05 && k < d) { d = k; m = { x, z }; } } }
    pontosFogo.set(sala, { ...(m ?? { x: cx, z: cz }), andar: e.andar });
  }
  return pontosFogo.get(sala);
}
  function lugarExt(x) { const q = J.xt.find((y) => y[0] === x.i); return !q ? { x: x.x, z: x.z, andar: x.andar } : q[1] ? null : { x: q[2], z: q[3], andar: q[4] }; }
  function mandarBombeiros(h) {
  if (J.f !== 'jogo') return;
  for (const f of J.fo) {
    if (h - (fogoDesde.get(f[0]) ?? h) < 22 || h < (chamados.get(f[0]) ?? 0)) continue; chamados.set(f[0], h + 30); const a = N.porId[f[0]].andar, p = { x: f[1] + 1.7, z: f[2] }; N.colidir(p, RAIO, a);
    const b = bonecos.filter((q) => !J.d.includes(q.id) && !J.i.includes(q.id) && !q.sobe && !q.vaiC && !q.fazC).map((q) => ({ q, r: N.rota({ x: q.x, z: q.z, andar: q.andar }, { ...p, andar: a }) })).filter((q) => q.r.length).sort((x, y) => x.r.length - y.r.length)[0];
    if (b) Object.assign(b.q, { rota: b.r, alvo: null, pausa: .5, vaiT: -1, fazT: -1, vaiF: f[0] });
  }
}
  function lugarCaixa(i) { const c = J.cx[i], h = CAIXAS[i]; return !c || !h || c[0] ? null : c[3] < 0 ? { x: h.x, z: h.z, andar: h.andar } : { x: c[1], z: c[2], andar: c[3] }; }
  const DIST_CAIXA = 1.12;
  function empurrarCaixa(i, b) { const o = lugarCaixa(i), l = Math.hypot(o.x - b.x, o.z - b.z) || 1; for (const g of [0, 1.1, -1.1, 2]) { const a = Math.atan2(o.x - b.x, o.z - b.z) + g, q = { x: o.x + Math.sin(a) * 1.3, z: o.z + Math.cos(a) * 1.3 }; N.colidir(q, .56, o.andar); if (Math.hypot(q.x - o.x, q.z - o.z) > .8 || g === 2) return aplicar({ ...J, v: J.v + 1, cx: J.cx.map((c, k) => (k === i ? ['', arred(q.x), arred(q.z), o.andar] : c)) }); } }
  const relogioRadio = Array.from({ length: R.RADIOS }, () => ({ v: -1, t: 0 }));
  function lugarRadio(i) { // onde ele está agora: na origem, no chão, no carrinho ou com alguém
  const r = J.rs[i], c = nave.radios[i]; if (!r || !c) return null; const [, , , id, x, z, a, rumo] = r;
  if (id === 'carro') return { x: carro.x, z: carro.z, y: carro.y, andar: N.carro.andar, carro: true };
  if (id) { const o = id === eu() ? jogador : outros.get(id); return o ? { x: o.pos.x, z: o.pos.z, y: o.pos.y, andar: N.andarDe(o.pos.y), quem: o } : { x: c.x, z: c.z, y: N.yDo(c.andar), andar: c.andar, some: true }; }
  return a < 0 ? { x: c.x, z: c.z, y: N.yDo(c.andar), alto: c.y, rumo: c.ry, andar: c.andar } : { x, z, y: N.yDo(a), alto: 0, rumo, andar: a };
}
  const sobeDe = (i, de, para, x, z) => ({ i, de, para, desce: N.ORDEM.indexOf(para) > N.ORDEM.indexOf(de), t: 0, x0: x, z0: z });
  const T_ESCADA = 3.8;
  function andarNaEscada(b, dt, rumoDe, anim) {
  const s = b.sobe, e = N.ESCADAS[s.i], de = N.yDo(s.de), ate = N.yDo(s.para); s.t += dt;
  if (s.t < .55) { const k = s.t / .55; b.x = s.x0 + (e.xs - s.x0) * k; b.z = s.z0 + (e.z - s.z0) * k; b.y = de; rumoDe(e.rumo, dt); anim('Andar', ANDAR.ritmo); return false; }
  const k = Math.min(1, (s.t - .55) / T_ESCADA);
  if (k < 1) { b.x = e.xs; b.z = e.z; b.y = de + (ate - de) * k; rumoDe(e.rumo, dt); anim(s.desce ? 'Escada_Descer' : 'Escada_Subir', 2.6); return false; }
  const q = Math.min(1, (s.t - .55 - T_ESCADA) / .8);
  b.y = ate; b.x = e.xs + (e.xf - e.xs) * q; b.z = e.z; rumoDe(e.rumo + Math.PI, dt); anim('Andar', ANDAR.ritmo);
  if (q < 1) return false;
  b.andar = s.para; b.sobe = null; return true;
}
  const arred = (v) => Math.round(v * 100) / 100;
  const pontoCorpo = (c) => (c[7] === 9 ? { x: carro.x, z: carro.z, y: N.yDo(N.carro.andar) } : c[7] > 1 && robos[c[7] - 2] ? atrasDoRobo(robos[c[7] - 2]) : { x: c[1], z: c[2], y: N.yDo(c[6]) });
  const atrasDoRobo = (r) => ({ x: r.pos.x - Math.sin(r.rumo) * .95, z: r.pos.z - Math.cos(r.rumo) * .95, y: N.yDo(r.andar) });
  let sabFim = 0;
  const emFogo = (id) => J.fo.some((f) => f[0] === id);
  function consertos() {
  if (!J.x || (J.f !== 'jogo' && J.f !== 'espera')) return [];
  if (J.x[1] === 'grav') return nave.paineis.filter((p) => p.porta.a === J.x[2] || p.porta.b === J.x[2]).map((p) => ({ ...CONSERTOS.grav, x: p.x, z: p.z, rumo: p.olhar, andar: p.andar, parte: 0 }));
  return CONSERTOS[J.x[1]].map((c, k) => ({ ...c, andar: N.porId[c.sala].andar, parte: k })).filter((c) => !((J.x[3] >> c.parte) & 1));
}
  let sabotarEm = 0;
  const pontoRadar = (id) => { const p = posDe(id), c = J.c.find((q) => q[0] === id); if (c) return [c[1], c[2], c[6]]; if (!p) return null; const [x, z, a] = chaoDe(p); return [Math.round(x), Math.round(z), a]; };
  function chamarBonecos() {
  const pts = consertos(), usados = new Set(), l = J.x[1] === 'grav' ? pts.slice(0, 1) : pts;
  for (const c of l) {
    const b = bonecos.filter((q) => !usados.has(q.id) && !J.d.includes(q.id) && !J.i.includes(q.id) && !q.sobe).map((q) => ({ q, r: N.rota({ x: q.x, z: q.z, andar: q.andar }, { x: c.x, z: c.z, andar: c.andar }) })).filter((q) => q.r.length).sort((p, q) => p.r.length - q.r.length)[0];
    if (b) { usados.add(b.q.id); Object.assign(b.q, { rota: b.r, alvo: null, pausa: .8 + Math.random(), vaiT: -1, fazT: -1, vaiC: { n: J.x[0], parte: c.parte, rumo: c.rumo, anim: c.anim } }); }
  }
}
  let J = R.novo();
  let batida = 0;
  let bonecos = [];
  let faseFim = 0;
  let facaEm = 0;
  let botaoEm = 0;
  let votos = new Map();
  let esperasClasse = new Map();
  let horaMorte = new Map();
  let disfarceFim = 0;
  const fimDe = { es: 0, iv: 0, rd: 0, al: 0 };
  let esperasFaca = new Map();
  let testemunhas = new Map();
  let ausentes = new Map();
  const agoraS = () => performance.now() / 1000;
  function lugar(i) { const a = i / 14 * Math.PI * 2 + Math.PI / 14; return { x: Math.sin(a) * 3.2, z: Math.cos(a) * 3.2, rumo: a + Math.PI }; }
  const vaga = (id) => { const k = Math.max(0, J.y.indexOf(id)); return { x: -5.6 + (k % 4) * 2.4, z: 12.4 + (k >> 2) * 1.8 + (k % 2) * .5 }; };
  const posDe = (id) => (id === eu() ? jogador.pos : /^r[0-2]$/.test(id) ? robos[id[1]].pos : outros.get(id)?.pos);
  const linha = (a, b) => N.linha(a, b, N.andarDe(a.y ?? 0), N.andarDe(b.y ?? 0));
  const naCaixa = (p) => N.andarDe(p.y) !== N.NO_DUTO && p.y - N.yDo(N.andarDe(p.y)) > .5;
  const noAlto = (x, z, a) => nave.armarios.find((q) => q.andar === a && Math.hypot(q.x - x, q.z - z) < .3) ?? null;
  const altoPerto = (p, d = 2.15) => nave.armarios.filter((q) => q.andar === N.andarDe(p.y) && Math.hypot(q.x - p.x, q.z - p.z) < d).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] ?? null;
  const chaoDe = (p) => { if (N.naCabine(p.x, p.z)) return [arred(p.x), 9.7, N.elevador.parado ? N.elevador.para : Math.min(3, N.andarDe(p.y))]; if (naCaixa(p)) { const q = { x: p.x + .02, z: p.z }; N.colidir(q, RAIO, N.andarDe(p.y)); return [arred(q.x), arred(q.z), N.andarDe(p.y)]; } if (N.andarDe(p.y) !== N.NO_DUTO) return [arred(p.x), arred(p.z), N.andarDe(p.y)]; const g = N.saidaPerto(p.x, p.z, 99); return [arred(g.x + g.nx), arred(g.z + g.nz), N.porId[g.e].andar]; };
  function decidir(id, t, a) {
  let Q = J;
  if (t === 'matar') {
    if (escondido(a)) return;
    const p = posDe(id), q = posDe(a), h = agoraS();
    if (!p || !q || Math.abs(p.y - q.y) > 1 || Math.hypot(p.x - q.x, p.z - q.z) > R.alcance(J) + 1.6 || h < (esperasFaca.get(id) ?? 0) - 1.5 || J.iv === id) return;
    { const S_ = R.segurou(J, id, a); if (S_) { esperasFaca.set(id, h + J.o.faca); return mudarPartida(S_); } } // o escudo gasta a faca de quem atacou
    const v = quem(a);
    const [cx, cz, ca] = N.andarDe(q.y) === N.NO_DUTO ? chaoDe(q) : [arred(q.x), arred(q.z), N.andarDe(q.y)]; // morto dentro do duto: o corpo cai na sala da grade
    Q = R.matar(J, id, a, [cx, cz, arred(a === eu() ? jogador.rumo : outros.get(a).rumo), Math.max(0, ANIMAIS.findIndex(([x]) => x === v.animal)), Math.max(0, Object.keys(CORES).indexOf(v.cor)), ca]);
    if (Q === J) return; horaMorte.set(a, h); if (Q.al && Q.al !== J.al) fimDe.al = h + R.ALARME;
    if (Q.f === 'jogo') { // pistas em volta do corpo
      const andar = ca; let base = R.levando(Q, a) ? R.soltar(Q, a, cx, cz, andar) : Q;
      Q = R.deixarPistas(base, a, R.escolherFatos(base, id, quem).map((f, n) => { const g = Math.random() * 6.28, c = { x: cx + Math.sin(g) * (1.3 + n * .5), z: cz + Math.cos(g) * (1.3 + n * .5) }; const alto = !n && Math.random() < .3 ? altoPerto({ x: cx, z: cz, y: N.yDo(andar) }, 9) : null; if (alto) return [f, arred(alto.x), arred(alto.z), andar]; N.colidir(c, RAIO, andar); return [f, arred(c.x), arred(c.z), andar]; })); // às vezes uma pista fica no alto de um armário
    }
    esperasFaca.set(id, h + J.o.faca);
    for (const b of bonecos) if (b.id !== a && b.id !== id && !J.d.includes(b.id) && !J.i.includes(b.id) && Math.hypot(b.x - q.x, b.z - q.z) < 6 && linha(b, q) && R.parece(J, id) !== b.id) testemunhas.set(b.id, R.parece(J, id)); // o disfarce engana quem viu
  } else if (t === 'reunir') {
    const p = posDe(id); if (!a && (agoraS() < botaoEm - 1.5 || !p || N.andarDe(p.y) || Math.hypot(p.x, p.z) > 5)) return; // o botão fica na mesa
    const c = a ? J.c.find((x) => x[0] === a) : null, o_ = c && pontoCorpo(c);
    if (a && (!c || !p || N.andarDe(p.y) !== N.andarDe(o_.y) || Math.hypot(p.x - o_.x, p.z - o_.z) > R.VER_CORPO + 1.6)) return;
    let base = J; for (const g of J.g) if (g[5] && g[5] !== 'carro') { const o = posDe(g[5]); if (o) base = R.soltar(base, g[5], ...chaoDe(o)); }
    for (const r of J.rs) if (r[3] && r[3] !== 'carro') { const o = posDe(r[3]); if (o) base = R.largarRadio(base, r[3], ...chaoDe(o)); }
    for (const c of J.cx) if (c[0] && c[0] !== 'carro') { const o = posDe(c[0]); if (o) { const [x, z, an] = chaoDe(o), q = { x, z }; N.colidir(q, .56, an); base = R.largarCaixa(base, c[0], arred(q.x), arred(q.z), an); } }
    Q = R.reunir(base, id, a || null); if (Q === base) return; votos = new Map(); suspeitas.clear(); guardarLugares(o_);
  } else if (t === 'disfarce') {
    if (agoraS() < (esperasClasse.get(id) ?? 0) - 1.5) return; Q = R.disfarcar(J, id, a); if (Q === J) return; disfarceFim = agoraS() + R.DISFARCE; esperasClasse.set(id, disfarceFim + R.ESPERA_CLASSE.dis);
  } else if (t === 'radar' || t === 'escudo' || t === 'sumir') {
    const h = agoraS(), c = { radar: 'rad', escudo: 'prt', sumir: 'cam' }[t], k = { rad: 'rd', prt: 'es', cam: 'iv' }[c]; if (h < (esperasClasse.get(id) ?? 0) - 1.5 || (c === 'cam' && carro.q === id)) return;
    Q = c === 'rad' ? R.usarRadar(J, id, a) : c === 'prt' ? R.proteger(J, id, a) : R.sumir(J, id); if (Q === J) return; fimDe[k] = h + R.DURA[c]; esperasClasse.set(id, fimDe[k] + R.ESPERA_CLASSE[c]);
  } else if (t === 'examinar') {
    const p = posDe(id), c = J.c.find((x) => x[0] === a), o_ = c && pontoCorpo(c); if (!c || !p || N.andarDe(p.y) !== N.andarDe(o_.y) || Math.hypot(p.x - o_.x, p.z - o_.z) > R.VER_CORPO + 1.6) return;
    Q = R.examinar(J, id, a, quem, Math.round(agoraS() - (horaMorte.get(a) ?? agoraS())));
  } else if (t === 'sabotar') {
    const [tipo, sala] = String(a).split(':'), e = N.porId[sala]; if (agoraS() < sabotarEm - 1.5 || (tipo === 'grav' && (!e?.sala || e.fechada))) return;
    Q = R.sabotar(J, id, tipo, tipo === 'grav' ? sala : '');
  } else if (t === 'consertar') {
    const p = posDe(id), c = consertos().filter((q) => q.parte === Number(a)); if (!p || !c.some((q) => q.andar === N.andarDe(p.y) && Math.hypot(q.x - p.x, q.z - p.z) < 3)) return;
    Q = R.consertar(J, id, Number(a));
  } else if (t === 'tarefa') {
    const T = TAREFAS[a], p = posDe(id); if (!T || !p || N.andarDe(p.y) !== N.porId[T.sala].andar || Math.hypot(p.x - T.x, p.z - T.z) > 3 || emFogo(T.sala)) return;
    Q = R.tarefa(J, id, Number(a));
  } else if (t === 'pegar') {
    const g = J.g.find((x) => x[0] === Number(a)), p = posDe(id); if (!g || !p || N.andarDe(p.y) !== g[4] || Math.hypot(p.x - g[2], p.z - g[3]) > 3 || (noAlto(g[2], g[3], g[4]) && !naCaixa(p))) return;
    Q = R.pegar(J, id, g[0]);
  } else if (t === 'soltaralto') {
    const p = posDe(id), o = p && naCaixa(p) && altoPerto(p, 2.6); if (o && !J.g.some((g) => g[5] === '' && noAlto(g[2], g[3], g[4]) === o)) Q = R.soltar(J, id, arred(o.x), arred(o.z), o.andar);
  } else if (t === 'soltar') {
    const p = posDe(id); if (p) Q = R.soltar(J, id, ...chaoDe(p));
  } else if (t === 'entregar') Q = R.entregar(J, id, a);
  else if (t === 'guardar' || t === 'tirar') {
    const p = posDe(id); if (!p || N.andarDe(p.y) !== N.carro.andar || Math.hypot(p.x - carro.x, p.z - carro.z) > 3.5) return;
    Q = t === 'guardar' ? R.guardar(J, id) : R.tirar(J, id);
  } else if (t === 'analisar') {
    const p = posDe(id); if (!p || N.andarDe(p.y) || Math.hypot(p.x - LABORATORIO.x, p.z - LABORATORIO.z) > 3) return;
    Q = R.analisar(J, id);
  } else if (t === 'destruir') Q = R.destruir(J, id);
  else if (t === 'extintor') { const x = EXTINTORES[a], p = posDe(id), o = x && lugarExt(x); if (!o || !p || N.andarDe(p.y) !== o.andar || Math.hypot(p.x - o.x, p.z - o.z) > 3) return; Q = R.pegarExtintor(J, id, x.i); }
  else if (t === 'largarext') { const p = posDe(id); if (p) Q = R.largarExtintor(J, id, ...chaoDe(p)); }
  else if (t === 'apagarfogo') { const f = J.fo.find((q) => q[0] === a), p = posDe(id); if (!f || !p || N.andarDe(p.y) !== N.porId[f[0]].andar || Math.hypot(p.x - f[1], p.z - f[2]) > 5 || (!R.extintorDe(J, id) && !/^b/.test(id))) return; Q = R.apagarFogo(J, id, a); }
  else if (t === 'caixa') { const o = lugarCaixa(Number(a)), p = posDe(id); if (!o || !p || N.andarDe(p.y) !== o.andar || Math.hypot(p.x - o.x, p.z - o.z) > 3) return; Q = R.pegarCaixa(J, id, Number(a)); }
  else if (t === 'largarcaixa') { const p = posDe(id); if (!p) return; const r = id === eu() ? jogador.rumo : outros.get(id)?.rumo ?? 0, [x, z, an] = chaoDe(p), q = { x: x + Math.sin(r) * DIST_CAIXA, z: N.naCabine(p.x, p.z) ? 9.6 : z + Math.cos(r) * DIST_CAIXA }; N.colidir(q, .5, an); Q = R.largarCaixa(J, id, arred(q.x), arred(q.z), an); }
  else if (t === 'carro') {
    const [acao, quem_] = String(a).split(':'), p = posDe(id); if (acao === 'descer') Q = R.descer(J, id);
    else {
      if (!p || N.andarDe(p.y) !== N.carro.andar || Math.hypot(p.x - carro.x, p.z - carro.z) > (acao === 'corpo' ? 5 : 3.8) || (acao === 'subir' && carro.q === id)) return;
      if (acao === 'corpo') { const c = J.c.find((q) => q[0] === quem_), o = c && pontoCorpo(c); if (!o || N.andarDe(o.y) !== N.carro.andar || Math.hypot(o.x - p.x, o.z - p.z) > 4) return; Q = R.corpoNoCarro(J, id, quem_); }
      else if (acao === 'tirarcorpo') { const [x, z, an] = chaoDe({ x: carro.x + Math.cos(carro.rumo) * 1.5, z: carro.z - Math.sin(carro.rumo) * 1.5, y: carro.y }), q = { x, z }; N.colidir(q, RAIO, an); Q = R.tirarCorpo(J, id, arred(q.x), arred(q.z), an); }
      else Q = { ext: () => R.extintorNoCarro(J, id), tirarext: () => R.tirarExtintor(J, id), caixa: () => R.caixaNoCarro(J, id), tirarcaixa: () => R.pegarCaixa(J, id, R.caixaDe(J, 'carro')), subir: () => R.subir(J, id) }[acao]?.() ?? J;
    }
  }
  else if (t === 'armario') { const x = nave.armarios[a], p = posDe(id); if (!x || !p || N.andarDe(p.y) !== x.andar || Math.hypot(p.x - x.fx, p.z - x.fz) > 2.6) return; Q = R.abrirArmario(J, id, x.i); }
  else if (t === 'radio') {
    const [n, acao] = String(a).split(':'), i = Number(n), p = posDe(id), o = lugarRadio(i); if (!o || !p || !R.podeMandar(J, id)) return;
    const chefe = id === eu() && J.f === 'espera', aqui = N.andarDe(p.y) === o.andar && Math.hypot(o.x - p.x, o.z - p.z) < 3.8; if (!aqui && !(chefe && ['liga', 'desliga', 'proxima'].includes(acao))) return;
    if (['liga', 'desliga', 'proxima'].includes(acao)) Q = R.radio(J, i, acao, MUSICAS.length); else if (acao === 'pegar') Q = R.pegarRadio(J, id, i);
  } else if (t === 'largarradio') {
    const p = posDe(id); if (!p) return; const r = id === eu() ? jogador.rumo : outros.get(id)?.rumo ?? 0, [x, z, an] = chaoDe(p), q = { x: x + Math.sin(r) * .75, z: z + Math.cos(r) * .75 }; N.colidir(q, .35, an); Q = R.largarRadio(J, id, arred(q.x), arred(q.z), an, arred(r));
  } else if (t === 'radiocarro') { const p = posDe(id); if (!p || N.andarDe(p.y) !== N.carro.andar || Math.hypot(p.x - carro.x, p.z - carro.z) > 3.5) return; Q = R.radioNoCarro(J, id); }
  else if (t === 'acender') { if (Object.hasOwn(N.porId, a)) Q = R.acender(J, id, a); }
  else if (t === 'robo') {
    const [i, tipo, sala] = String(a).split(':'), r = robos[i], p = posDe(id), e = Object.hasOwn(N.porId, sala) ? N.porId[sala] : null, k = R.ORDENS.indexOf(tipo);
    if (!r || !p || !e?.sala || e.fechada || !N.abertos.has(e.andar) || k < 1 || !R.podeMandar(J, id) || !roboLivre(r)) return;
    if (N.andarDe(p.y) !== r.andar || Math.hypot(p.x - r.pos.x, p.z - r.pos.z) > 4) { if (J.cl[id] !== 'pro' || J.d.includes(id) || J.f !== 'jogo' || agoraS() < (esperasClasse.get(id) ?? 0) - 1.5) return; esperasClasse.set(id, agoraS() + R.ESPERA_CLASSE.pro); } // o Programador manda de longe
    const ligado = r.tipo; Object.assign(r, { tipo: k, alvo: sala, etapa: ligado ? 1 : 0, t: 0, rota: null, espera: 0 }); enviado = ''; return;
  } else if (t === 'desligar') {
    const r = robos[a], p = posDe(id); if (!r || !p || !r.tipo || r.etapa === 5 || !R.podeMandar(J, id) || N.andarDe(p.y) !== r.andar || Math.hypot(p.x - r.pos.x, p.z - r.pos.z) > 3.2) return;
    Object.assign(r, { etapa: 5, t: 0, rota: null }); enviado = ''; Q = largarCarga(r);
  }
  else if (t === 'voto') {
    Q = R.votou(J, id);
    if (Q === J) return;
    votos.set(id, String(a));
    if (R.vivos(Q).every((x) => Q.z.includes(x))) Q = R.contar(Q, votos);
  }
  if (Q !== J) mudarPartida(Q);
}
  function comandar(dt) {
  const h = agoraS();
  if (J.f !== 'espera' && h >= faseFim && J.f !== 'jogo') {
    const ia = J.f; mudarPartida(R.avancar(J, votos));
    if (J.f === 'jogo') { esperasFaca = new Map(J.i.map((x) => [x, facaEm])); esperasClasse = new Map(Object.keys(J.cl).map((x) => [x, h + R.INICIO_CLASSE])); if (ia === 'papel') horaMorte.clear(); }
    if (ia === 'reuniao') votos = new Map();
  }
  if (J.df && h > disfarceFim) mudarPartida(R.tirarDisfarce(J));
  for (const k in fimDe) if (J[k] && (h > fimDe[k] || (k === 'iv' && (!R.maosLivres(J, J.iv) || carro.q === J.iv)))) mudarPartida(R.acabou(J, k));
  if (J.x?.[1] === 'oxi' && h > sabFim) mudarPartida(J.f === 'espera' ? { ...J, v: J.v + 1, x: null } : R.estourar(J));
  mandarBombeiros(h); if (J.pg && J.pg !== eu() && !outros.has(J.pg)) mudarPartida(R.descer(J, J.pg));
  J.rs.forEach((r, i) => { const c = relogioRadio[i]; if (!r[1]) return; if (c.v !== r[0]) { c.v = r[0]; c.t = h; } else if (h - c.t > (MUSICAS[r[2]]?.dura ?? 90)) mudarPartida(R.radio(J, i, 'proxima', MUSICAS.length)); });
  // quem saiu da sala conta como fora da partida depois de um tempo
  if (R.emPartida(J)) for (const id of R.vivos(J)) {
    const o = outros.get(id);
    if (id === eu() || (o && (o.bot || performance.now() - o.visto < AUSENTE))) { ausentes.delete(id); continue; }
    if (!ausentes.has(id)) ausentes.set(id, h); else if (h - ausentes.get(id) > 8) { ausentes.delete(id); mudarPartida(R.sair(J, id)); }
  }
  // boneco morto termina as tarefas aos poucos, para não travar a tripulação
  if (J.f === 'jogo' && h > proximoMorto) { proximoMorto = h + 12; const b = bonecos.find((q) => J.d.includes(q.id) && !J.i.includes(q.id) && R.deles(J, q.id).some((k) => !((J.t[q.id] >> k) & 1))); if (b) { const n = R.deles(J, b.id).find((k) => !((J.t[b.id] >> k) & 1)); mudarPartida(R.tarefa(J, b.id, n)); } }
  moverBonecos(dt); for (const r of robos) mandarRobo(r, dt);
}
  let proximoMorto = 0;
  const criarBoneco = (id, animal, c, nome) => ({ id, animal, cor: c, nome, x: 0, y: 0, z: 0, andar: 0, sobe: null, rota: [], fazT: -1, vaiT: -1, fingiu: 0, rumo: 0, anim: 'Parado', vezes: 0, ritmo: 1, alvo: null, pausa: Math.random() * 2, preso: 0, i: 0, x_: '', denuncia: 0, votaEm: 0 });
  const resumoBoneco = (b) => [b.id, b.animal, b.cor, b.nome, [arred(b.x), arred(b.z), arred(Math.atan2(Math.sin(b.rumo), Math.cos(b.rumo))), arred(b.y)], [b.anim, b.vezes, arred(b.ritmo)], { i: b.i, x: b.x_ }];
  const animarBoneco = (b, a, ritmo = 1) => { if (b.anim !== a) { b.anim = a; b.vezes++; b.ritmo = ritmo; } };
  const falaBoneco = (b, x) => { b.i++; b.x_ = x; };
  function moverBonecos(dt) {
  ajustarBonecos();
  const h = agoraS(), mesa = R.naMesa(J) || J.f === 'papel';
  for (const b of bonecos) {
    const morto = J.f !== 'espera' && J.d.includes(b.id);
    if (mesa) {
      const l = lugar(Math.max(0, J.j.indexOf(b.id)));
      if (!morto || (J.f === 'resultado' && J.r?.x === b.id)) { b.x = l.x; b.z = l.z; b.y = 0; b.andar = 0; b.sobe = null; b.rota = []; b.rumo = l.rumo; animarBoneco(b, 'Parado'); b.alvo = null; b.pausa = 1 + Math.random() * 3; b.denuncia = 0; b.fazT = b.vaiT = -1; if (J.f === 'papel') b.fingiu = 0; }
      if (J.f === 'reuniao') { b.votaEm = 0; if (b.sorteP !== J.p) { b.sorteP = J.p; b.sorte = Math.random(); } const s = testemunhas.get(b.id); if (s && !morto && !b.contou && h > faseFim - 24) { b.contou = true; falaBoneco(b, `Foi ${quem(s).nome}! Eu vi!`); } else if (!s && !morto && !b.contou && h > faseFim - J.s * (.25 + .5 * b.sorte)) { b.contou = true; palpite(b); } }
      if (J.f === 'votos' && !morto && !J.z.includes(b.id)) {
        if (!b.votaEm) b.votaEm = h + 4 + Math.random() * 12;
        else if (h > b.votaEm) {
          decidir(b.id, 'voto', votoDoBoneco(b));
          if (J.f !== 'votos') break;
        }
      }
      if (J.f === 'resultado') { b.contou = false; testemunhas.delete(b.id); }
      continue;
    }
    if (J.f === 'fim') { animarBoneco(b, 'Parado'); continue; }
    if (morto && J.y.includes(b.id) && J.f === 'jogo') { const q = vaga(b.id); if (Math.hypot(b.x - q.x, b.z - q.z) > 2.5) { b.x = q.x; b.z = q.z; b.y = 0; b.andar = 0; b.rumo = Math.PI; b.sobe = null; b.rota = []; } b.rumo += dt * .25 * (b.id.charCodeAt(1) % 2 ? 1 : -1); animarBoneco(b, 'Gravidade_Zero'); continue; }
    if (morto) continue;
    if (b.cai > 0) { b.cai -= dt; animarBoneco(b, b.cai > 1.5 ? 'Cair_no_Chao' : 'Levantar'); if (b.cai <= 0) { animarBoneco(b, 'Parado'); b.pausa = .5; } continue; }
    if (b.sobe) { andarNaEscada(b, dt, (r) => { b.rumo += difAng(b.rumo, r) * (1 - Math.exp(-dt * 9)); }, (a, r) => animarBoneco(b, a, r)); continue; }
    if (J.f === 'jogo') {
      const vivosAgora = R.vivos(J);
      if (J.i.includes(b.id)) {
        if (!J.x && h > sabotarEm + 4 && Math.random() < dt * .045) { const ss = N.ESPACOS.filter((e) => e.sala && !e.fechada && N.abertos.has(e.andar)), t = ['luz', 'oxi', 'grav'][Math.floor(Math.random() * 3)]; decidir(b.id, 'sabotar', `${t}:${t === 'grav' ? ss[Math.floor(Math.random() * ss.length)].id : ''}`); }
        if (h > (esperasFaca.get(b.id) ?? 0) + 2) {
          const v = vivosAgora.filter((x) => !J.i.includes(x) && !escondido(x)).map((x) => ({ x, p: posDe(x) })).filter((q) => q.p).sort((q, r) => Math.hypot(q.p.x - b.x, q.p.z - b.z) - Math.hypot(r.p.x - b.x, r.p.z - b.z))[0];
          const olhos = vivosAgora.filter((x) => x !== b.id && x !== v?.x && !J.i.includes(x) && posDe(x) && Math.hypot(posDe(x).x - b.x, posDe(x).z - b.z) < 6 && linha(posDe(x), b)).length;
          const pressa = h - esperasFaca.get(b.id);
          if (v && Math.hypot(v.p.x - b.x, v.p.z - b.z) < R.alcance(J) && linha(b, v.p) && (olhos === 0 || (olhos === 1 && pressa > 15) || pressa > 35)) {
            b.rumo = Math.atan2(v.p.x - b.x, v.p.z - b.z); b.anim = 'Facada'; b.vezes++; b.ritmo = 1; b.pausa = 1; b.alvo = null;
            decidir(b.id, 'matar', v.x);
            if (J.f !== 'jogo') break;
            continue;
          }
          if (v && pressa > 8 && linha(b, v.p)) { b.alvo = { x: v.p.x, z: v.p.z }; b.rota = []; }
        }
      } else {
        const c = J.c.find((q) => { const o = pontoCorpo(q); return Math.hypot(o.x - b.x, o.z - b.z) < (q[7] ? 2.6 : 5.5) && linha(b, o); }), cp = c && pontoCorpo(c);
        if (c && !b.denuncia) b.denuncia = h + 1.5 + Math.random() * 3;
        if (!c) b.denuncia = 0;
        else if (h > b.denuncia) {
          b.alvo = { x: cp.x, z: cp.z }; b.rota = []; b.pausa = 0;
          if (Math.hypot(cp.x - b.x, cp.z - b.z) < R.VER_CORPO) { decidir(b.id, 'reunir', c[0]); if (J.f !== 'jogo') break; }
        }
      }
    }
    if (b.pausa > 0) {
      b.pausa -= dt; if (b.anim !== 'Facada' && !(b.fazT >= 0) && !b.fazC && !b.fazF) animarBoneco(b, 'Parado');
      if (b.pausa <= 0 && b.fazF) { const f = b.fazF; b.fazF = null; decidir(b.id, 'apagarfogo', f); }
      if (b.pausa <= 0 && b.fazC) { const c = b.fazC; b.fazC = null; if (J.x?.[0] === c.n) { decidir(b.id, 'consertar', String(c.parte)); if (J.x) chamarBonecos(); } }
      if (b.pausa <= 0 && b.fazT >= 0) { const n = b.fazT; b.fazT = -1; b.fingiu |= 1 << n; if (J.f === 'jogo') { decidir(b.id, 'tarefa', String(n)); if (J.f !== 'jogo') break; } }
      continue;
    }
    if (!b.alvo) {
      if (!b.rota.length) { // escolhe uma sala qualquer e um canto livre dela
        const falta = J.f === 'jogo' ? R.deles(J, b.id).filter((n) => !(((J.i.includes(b.id) ? b.fingiu : J.t[b.id]) >> n) & 1)) : []; b.vaiT = -1;
        if (falta.length && Math.random() < .6) { b.vaiT = falta[Math.floor(Math.random() * falta.length)]; const T = TAREFAS[b.vaiT]; b.rota = N.rota({ x: b.x, z: b.z, andar: b.andar }, { x: T.x, z: T.z, andar: N.porId[T.sala].andar }); }
        else if (J.f === 'jogo' && Math.random() < .22 && robos.some(roboLivre)) { const r = robos.filter(roboLivre)[0]; b.rota = N.rota({ x: b.x, z: b.z, andar: b.andar }, { x: 14.1, z: VAGAS[r.i], andar: 1 }); } // vai mandar em um robô
        else {
        const salas = N.ESPACOS.filter((e) => e.sala && !e.fechada && N.abertos.has(e.andar)), e = salas[Math.floor(Math.random() * salas.length)], q = { x: e.x0 + 1 + Math.random() * (e.x1 - e.x0 - 2), z: e.z0 + 1 + Math.random() * (e.z1 - e.z0 - 2) };
        N.colidir(q, RAIO, e.andar); b.rota = N.rota({ x: b.x, z: b.z, andar: b.andar }, { ...q, andar: e.andar });
        }
      }
      const q = b.rota.shift();
      if (!q) { b.pausa = 1; continue; }
      if (q.escada !== undefined) { b.sobe = sobeDe(q.escada, b.andar, q.para, b.x, b.z); b.contorna = null; continue; }
      if (q.porta !== undefined) { const p = N.PORTAS[q.porta]; if (!N.aberta(p)) { p.n++; b.pausa = 1.3; } continue; }
      b.alvo = q; b.preso = 0; b.contorna = null;
    }
    const dx = b.alvo.x - b.x, dz = b.alvo.z - b.z, d = Math.hypot(dx, dz);
    if (d < .4) { b.alvo = null; b.tentativas = 0; if (!b.rota.length) { b.pausa = 1 + Math.random() * 5; { const r = robos.find((q) => roboLivre(q) && q.andar === b.andar && Math.hypot(q.pos.x - b.x, q.pos.z - b.z) < 3.6); if (r && J.f === 'jogo' && Math.random() < .5) { const ss = N.ESPACOS.filter((e) => e.sala && !e.fechada && N.abertos.has(e.andar)); decidir(b.id, 'robo', `${r.i}:${J.i.includes(b.id) ? ['luz', 'portas', 'corpo', 'pista', 'fogo'][Math.floor(Math.random() * 5)] : 'pista'}:${ss[Math.floor(Math.random() * ss.length)].id}`); } } if (b.vaiF && emFogo(b.vaiF)) { const f = J.fo.find((q) => q[0] === b.vaiF); b.fazF = b.vaiF; b.pausa = 5; b.rumo = Math.atan2(f[1] - b.x, f[2] - b.z); animarBoneco(b, 'Consertar'); } b.vaiF = null; if (b.vaiC && J.x?.[0] === b.vaiC.n) { b.fazC = b.vaiC; b.pausa = 4; b.rumo = b.vaiC.rumo; animarBoneco(b, b.vaiC.anim); } b.vaiC = null; if (b.vaiT >= 0) { const T = TAREFAS[b.vaiT]; b.fazT = b.vaiT; b.vaiT = -1; b.pausa = 6; b.rumo = T.rumo; animarBoneco(b, T.anim); } } continue; }
    if (b.preso > .35) { // bateu em algo: contorna por um lado, depois pelo outro
      b.preso = 0; b.tentativas = (b.tentativas || 0) + 1;
      if (b.tentativas > 4) { const c = CAIXAS.find((q) => { const o = lugarCaixa(q.i); return o && o.andar === b.andar && Math.hypot(o.x - b.x, o.z - b.z) < 1.5; }); if (c && J.cx[c.i][3] >= 0) { b.tentativas = 0; empurrarCaixa(c.i, b); } } // caixa no caminho: empurra
      if (b.tentativas > 9) { b.alvo = null; b.rota = []; b.tentativas = 0; continue; }
      b.contorna = { s: Math.ceil(b.tentativas / 2) % 2 ? 1 : -1, t: .5 + b.tentativas * .15 };
    }
    let a = Math.atan2(dx, dz);
    if (b.contorna) { a += b.contorna.s * 1.45; b.contorna.t -= dt; if (b.contorna.t <= 0) b.contorna = null; }
    b.rumo += difAng(b.rumo, a) * (1 - Math.exp(-dt * 9));
    const ax = b.x, az = b.z, p = { x: b.x + Math.sin(a) * ANDAR.vel * RAPIDEZ() * dt, z: b.z + Math.cos(a) * ANDAR.vel * RAPIDEZ() * dt };
    N.colidir(p, RAIO, b.andar); b.x = p.x; b.z = p.z;
    b.preso = Math.hypot(b.x - ax, b.z - az) < ANDAR.vel * RAPIDEZ() * dt * .35 ? b.preso + dt : Math.max(0, b.preso - dt);
    animarBoneco(b, 'Andar', ANDAR.ritmo);
  }
  relogioBots += dt;
  if (relogioBots > .08) {
    relogioBots = 0;
    const tem = new Set(bonecos.map((b) => b.id));
    for (const o of [...outros.values()]) if (o.bot && !tem.has(o.id)) tirarOutro(o);
    for (const b of bonecos) { const r = resumoBoneco(b); atualizarOutro(b.id, { bot: true, t: 1e14, an: r[1], c: r[2], n: r[3], p: r[4], a: r[5], m: r[6], h: batida }); }
  }
}
  let relogioBots = 0;
  const NO = { ref: 'no', lab: 'no', oxi: 'no', rea: 'no', dep: 'no', lim: 'no', obs: 'no', dor: 'no', han: 'no', tan: 'nos', bat: 'nas' };
  const naSala = (id) => (N.porId[id]?.nome ? `${NO[id] ?? 'na'} ${N.porId[id].nome.toLowerCase()}` : 'no corredor');
  let ondeCorpo = '';
  function guardarLugares(corpo) { ondeCorpo = corpo ? N.espacoEm(corpo.x, corpo.z, N.andarDe(corpo.y), .6)?.id ?? '' : ''; for (const b of bonecos) b.estava = N.espacoEm(b.x, b.z, b.andar, .6)?.id ?? ''; }
  const suspeitas = new Map();
  const liso = (x) => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function acusar(id, x) {
  const t = liso(x); if (J.d.includes(id) || J.f === 'resultado' || !/\b(foi|votem|votar|vote|vi|viu|impostor|matou|suspeito|suspeita)\b/.test(t) || /nao foi|estava com|\?/.test(t)) return;
  for (const q of R.vivos(J)) { const n = liso(quem(q).nome); if (q !== id && n.length > 1 && ` ${t.replace(/[^a-z0-9_ ]/g, ' ')} `.includes(` ${n} `)) suspeitas.set(q, (suspeitas.get(q) || 0) + (/\bvi\b/.test(t) ? 2 : 1)); }
}
  function palpite(b) { // de vez em quando um boneco desconfia de alguém; o impostor faz isso mais, para despistar
  const imp = J.i.includes(b.id), alvos = R.vivos(J).filter((x) => x !== b.id && !(imp && J.i.includes(x))); if (!alvos.length || Math.random() > (imp ? .35 : .14)) return;
  const x = quem(alvos[Math.floor(Math.random() * alvos.length)]).nome; falaBoneco(b, [`Acho que foi ${x}`, `Votem em ${x}`, `${x} é suspeito`][Math.floor(Math.random() * 3)]);
}
  function votoDoBoneco(b) { // viu o crime: vota nele. Senão, quase sempre segue as acusações; sem nenhuma, às vezes arrisca
  const alvos = R.vivos(J).filter((x) => x !== b.id && !(J.i.includes(b.id) && J.i.includes(x))), s = testemunhas.get(b.id); if (s && alvos.includes(s)) return s; if (!alvos.length) return '';
  const l = alvos.map((x) => [x, suspeitas.get(x) || 0]).filter((q) => q[1]), soma = l.reduce((n, q) => n + q[1], 0), segue = Math.min(.8, .15 + .2 * Math.max(0, ...l.map((q) => q[1]))), sorte = Math.random(); // uma acusação só convence poucos
  if (soma && sorte < segue) { let r = Math.random() * soma; for (const [x, n] of l) if ((r -= n) < 0) return x; }
  return Math.random() < .45 ? '' : alvos[Math.floor(Math.random() * alvos.length)];
}
  function responderBonecos(id, x) {
  if (/^b/.test(id) || J.d.includes(id) || J.f === 'resultado') return;
  const t = x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), vivos = R.embaralhar(bonecos.filter((b) => !J.d.includes(b.id))), fase = J.p, salas = N.ESPACOS.filter((e) => e.sala && !e.fechada && N.abertos.has(e.andar)); let l = [];
  const achou = J.m?.[1] ? vivos.find((b) => b.id === J.m[0]) : null;
  if (/quem achou/.test(t)) l = achou ? [[achou, `Fui eu, ${naSala(ondeCorpo)}`]] : [];
  else if (/onde foi/.test(t)) l = achou ? [[achou, `Foi ${naSala(ondeCorpo)}`]] : [];
  else if (/onde.*(estava|estao)/.test(t)) l = vivos.slice(0, 4).map((b) => [b, `Eu estava ${naSala(J.i.includes(b.id) ? salas[Math.floor(Math.random() * salas.length)].id : b.estava)}`]);
  else if (/viu|viram/.test(t)) { const v = vivos.find((b) => testemunhas.has(b.id)); l = v ? [[v, `Eu vi! Foi ${quem(testemunhas.get(v.id)).nome}`]] : vivos.slice(0, 2).map((b) => [b, 'Não vi nada']); }
  else if (/robo/.test(t)) l = vivos.slice(0, 2).map((b) => [b, 'Não fui eu']);
  else if (/pular/.test(t)) l = vivos.slice(0, 1).map((b) => [b, 'Pode ser']);
  l.forEach(([b, f], i) => setTimeout(() => { if (J.p === fase || J.f === 'votos') if (souDono && !J.d.includes(b.id)) falaBoneco(b, f); }, 900 + i * 1100 + Math.random() * 700));
}
  // ---------- daqui para baixo, só existe no servidor
  const D = () => performance.now(), LADO = N.PASSO + .8;
  const deGente = new Map(), feitos = new Map(), fez = (id, k) => { const f = feitos.get(id) ?? {}; f[k] = (f[k] | 0) + 1; feitos.set(id, f); }; let encerrado = false, primeira = false;
  const pessoasS = () => [...outros.values()].filter((o) => !o.bot);
  function robosNaBase() { for (const r of robos) { Object.assign(r, { rumo: -Math.PI / 2, andar: 1, tipo: 0, alvo: '', etapa: 0, t: 0, rota: null }); Object.assign(r.pos, { x: 16.45, y: N.yDo(1), z: VAGAS[r.i] }); animarRobo(r, 'Desativado'); } }
  const por = (o, x, y, z, rumo) => { Object.assign(o.pos, { x, y, z }); o.rumo = rumo; o.folga = 1; };
  const andaresDe = (Q) => (mapa ? R.GRANDE : Q.f === 'espera' ? 4 : Q.a); let navePor = mapa ? R.GRANDE : 4; // o mapa não muda no meio da partida
  function mudarPartida(Q) {
    const a = J; J = Q; if (Q.k === a.k && Q.d.length > a.d.length) { const q = Q.ab.findIndex((n, i) => n > (a.ab[i] | 0)), v = Q.d.find((x) => !a.d.includes(x)); if (q >= 0 && v && !/^b/.test(v)) deGente.set(Q.j[q], (deGente.get(Q.j[q]) | 0) + 1); }
    const quer = andaresDe(Q); if (quer !== navePor) { navePor = quer; N.abrirAndares(quer); }
    if (Q.p !== a.p || Q.k !== a.k) aoFase(a);
    const x = Q.x, y = a.x;
    if (x && x[0] !== y?.[0]) { sabFim = agoraS() + R.TEMPO_OXI; if (Q.f === 'jogo') chamarBonecos(); }
    if (y?.[1] === 'grav' && x?.[2] !== y[2] && Q.f === 'jogo') for (const b of bonecos) if (!Q.d.includes(b.id) && b.y < N.TOPO / 2 && N.espacoEm(b.x, b.z, N.andarDe(b.y), .1)?.id === y[2]) b.cai = 2.9;
    if (y && !x && Q.f === 'jogo') sabotarEm = agoraS() + R.ESPERA_SABOTAR;
  }
  function aoFase(a) {
    const h = agoraS(); faseFim = h + J.s;
    if (J.f === 'papel') { primeira = true; N.viajar(N.elevador.n + 1, 0, 0, true); robosNaBase(); Object.assign(carro, { v: carro.v + 1, x: -5.2, z: 4.7, rumo: .6, q: '', y: 0 }); }
    if (J.f === 'papel' || J.f === 'reuniao') { if (carro.q) { carro.v++; carro.q = ''; } for (const o of pessoasS()) { const i = J.j.indexOf(o.id); if (i < 0 || J.y.includes(o.id)) continue; const l = lugar(i); por(o, l.x, 0, l.z, l.rumo); o.armario = 0; o.anim = ['Parado', (o.anim?.[1] ?? 0) + 1, 1]; } }
    if (J.f === 'jogo') {
      facaEm = h + (primeira ? 10 : J.o.faca); botaoEm = h + R.ESPERA_BOTAO; sabotarEm = h + (primeira ? 15 : R.ESPERA_SABOTAR); primeira = false;
      for (const o of pessoasS()) if (J.y.includes(o.id) && N.espacoEm(o.pos.x, o.pos.z, 0)?.id !== 'pri') { const q = vaga(o.id); por(o, q.x, 0, q.z, Math.PI); }
    }
    if (J.f === 'espera' && a.f !== 'espera') encerrado = true;
  }
  const ehAlma = (id) => J.d.includes(id) && !J.y.includes(id), ligado = (o) => o.ligado;
  function atualizarOutro(id, d) { // só bonecos chegam por aqui
    let o = outros.get(id); if (!o) { o = { id, bot: true, pos: { x: 0, y: 0, z: 0 }, rumo: 0, armario: 0 }; outros.set(id, o); }
    o.nome = d.n; o.cor = d.c; o.animal = d.an; Object.assign(o.pos, { x: d.p[0], z: d.p[1], y: d.p[3] }); o.rumo = d.p[2]; o.anim = d.a; o.fala = d.m;
  }
  const n_ = (v, a, b, p = 0) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : p);
  const livreDe = (x, z, an, folga) => { const q = { x, z }; N.colidir(q, .45, an, N.carro); return Math.hypot(q.x - x, q.z - z) < folga; };
  // o celular diz onde está; o servidor só aceita se dava para chegar lá andando
  function posicao(o, d) {
    const h = D() / 1000, dt = Math.min(4, h - (o.movEm ?? h)); o.movEm = h; if (!Array.isArray(d.p) || J.f !== 'jogo') return;
    o.folga = Math.min(8, (o.folga ?? 1) + dt * CORRER.vel * RAPIDEZ() * 1.3 + .02); o.sobra = Math.min(3, (o.sobra ?? 1) + dt * 6);
    const x = n_(d.p[0], -26, 26), z = n_(d.p[1], -27, 24), y = n_(d.p[3], N.FUNDO, 30), p = o.pos, dist = Math.hypot(x - p.x, z - p.z), aa = N.andarDe(p.y), ab = N.andarDe(y); let ok = true;
    if (J.pg === o.id) ok = Math.hypot(x - carro.x, z - carro.z) < 4;
    else if (J.y.includes(o.id)) ok = N.espacoEm(x, z, 0, .8)?.id === 'pri' && y < 4 && y > -.5;
    else if ((aa === N.NO_DUTO) !== (ab === N.NO_DUTO)) {
      const [f, t] = aa === N.NO_DUTO ? [p, { x, z }] : [{ x, z }, p], g = N.saidaPerto(f.x, f.z, 3); ok = R.podeDuto(J, o.id) && !!g && N.porId[g.e].andar === (aa === N.NO_DUTO ? ab : aa) && Math.hypot(g.x - t.x, g.z - t.z) < 3.2; if (ok) o.folga = 3;
    } else {
      const poco = (a, b) => N.naCabine(a, b) || N.ESCADAS.some((e) => Math.hypot(e.xs - a, e.z - b) < 2.2), dy = Math.abs(y - p.y);
      ok = dist <= o.folga && dy <= o.sobra + .95 && ((aa === ab && Math.abs(y - N.yDo(ab)) < 1.3) || ab === N.NO_DUTO || poco(x, z)) && (ab === N.NO_DUTO || N.abertos.has(ab));
      if (ok && !J.d.includes(o.id) && Math.abs(y - N.yDo(ab)) < .3 && o.armario <= 0 && !d.w && !N.ESCADAS.some((e) => Math.hypot(e.xs - x, e.z - z) < 2.8) && !(R.podeDuto(J, o.id) && N.GRADES.some((g) => N.porId[g.e].andar === ab && Math.hypot(g.x - x, g.z - z) < 2.2))) { // parede no caminho
        const n = Math.max(1, Math.ceil(dist / .4)); for (let i = 1; i <= n && ok; i++) ok = livreDe(p.x + (x - p.x) * i / n, p.z + (z - p.z) * i / n, ab, .75);
      }
      if (ok) { o.folga -= dist; o.sobra = Math.max(0, o.sobra - dy); }
    }
    if (ok) { p.x = x; p.y = y; p.z = z; o.rumo = n_(d.p[2], -4, 4); o.erros = Math.max(0, (o.erros ?? 0) - .02); } else { o.erros = (o.erros ?? 0) + 1; o.negados = (o.negados ?? 0) + 1; if (h - (o.corrigiu ?? -9) > .6) { o.corrigiu = h; o.volta = [arred(p.x), arred(p.z), arred(p.y)]; } }
  }
  function receber(id, d) {
    const o = outros.get(id), h = agoraS(); if (!o || o.bot || !d || typeof d !== 'object') return; o.visto = D();
    const vivo = !J.d.includes(id), noJogo = J.f === 'jogo', andar = () => N.andarDe(o.pos.y);
    posicao(o, d);
    if (Array.isArray(d.a) && typeof d.a[0] === 'string') o.anim = [d.a[0].slice(0, 30), n_(d.a[1], 0, 1e9), n_(d.a[2], .2, 4, 1)];
    if ('d' in d) o.dig = d.d ? 1 : 0; if ('f' in d) o.luz = d.f && vivo ? 1 : 0;
    if ('w' in d) { const w = n_(d.w, -40, 40) | 0, a = nave.armarios[Math.abs(w) - 1]; o.armario = w && noJogo && vivo && a && a.andar === andar() && Math.hypot(a.fx - o.pos.x, a.fz - o.pos.z) < 2.6 ? w : 0; }
    if (vivo && noJogo && Array.isArray(d.o)) N.PORTAS.forEach((q, k) => { const v = d.o[k]; if (Number.isSafeInteger(v) && v > q.n && v < q.n + 4 && q.andar === andar() && Math.hypot(q.x - o.pos.x, q.z - o.pos.z) < 4.5) q.n = v; });
    if (vivo && noJogo && Array.isArray(d.e)) { const [n, , para] = d.e, e = N.elevador; if (n === e.n + 1 && e.parado && J.x?.[1] !== 'luz' && N.abertos.has(para) && para !== e.para && (N.naCabine(o.pos.x, o.pos.z) || nave.paineis.some((p) => p.elev && p.andar === andar() && Math.hypot(p.x - o.pos.x, p.z - o.pos.z) < 4))) N.viajar(n, e.para, para); }
    if (Array.isArray(d.k) && Number.isSafeInteger(d.k[0]) && d.k[0] > carro.v && d.k[0] < carro.v + 1e6) {
      const v = d.k[0], pega = d.k[4] === id; if (pega && !carro.q && vivo && noJogo && J.pg !== id && N.carro.andar === andar() && Math.hypot(carro.x - o.pos.x, carro.z - o.pos.z) < 4.2) { carro.v = v; carro.q = id; } else if (!pega && carro.q === id) { carro.v = v; carro.q = ''; } else carro.v = v + 1;
    }
    if (d.m && typeof d.m === 'object' && n_(d.m.i, 0, 1e9) > (o.falaN ?? 0)) {
      o.falaN = d.m.i; const x = String(d.m.x ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').trim().slice(0, 80);
      const pr = !!x && R.frasePronta(x, SALAS_FALADAS, [...outros.values()].map((q) => q.nome));
      if (x && (pr || livres.has(id)) && h - (o.falou ?? -9) > .6 && !J.y.includes(id)) { o.falou = h; o.fala = { i: (o.fala?.i ?? 0) + 1, x, pr, dono: vivo ? 0 : 1 }; if (R.naMesa(J) && vivo) { acusar(id, x); responderBonecos(id, x); } }
    }
    if (Array.isArray(d.z) && !vivo && ehAlma(id) && Object.hasOwn(N.porId, d.z[1]) && h - (o.piscou ?? -99) > 8 && n_(d.z[0], 0, 1e9) > (o.pisca?.[0] ?? 0)) { o.piscou = h; o.pisca = [d.z[0], d.z[1]]; }
    if (Array.isArray(d.q)) for (const r of d.q.slice(-4)) {
      const n = n_(r?.n, 0, 1e9); if (n <= (o.pedidoN ?? 0)) continue; o.pedidoN = n; if (r.k !== J.k) continue;
      if (r.t === 'tarefa') { if (h - (o.tarefaEm ?? -9) < 2.5) continue; o.tarefaEm = h; }
      const a = J; decidir(id, String(r.t), String(r.a ?? '').slice(0, 60)); if (J === a) continue; // o que conta para os selos de missão
      if (r.t === 'analisar' && J.h !== a.h) fez(id, 'pistas'); else if (r.t === 'apagarfogo' && J.fo.length < a.fo.length) fez(id, 'fogos'); else if (r.t === 'consertar' && a.x && J.x?.[3] !== a.x[3]) fez(id, 'consertos'); else if (r.t === 'reunir' && J.m?.[1] && J.f === 'reuniao' && a.f === 'jogo' && !J.i.includes(id)) fez(id, 'corpos');
    }
  }
  function moverCarro() {
    const o = carro.q ? outros.get(carro.q) : null; if (carro.q && (!o || !o.ligado || J.d.includes(carro.q) || J.f !== 'jogo' || N.andarDe(o.pos.y) === N.NO_DUTO)) { carro.v++; carro.q = ''; }
    if (carro.q) { carro.x = o.pos.x + Math.sin(o.rumo) * CABO; carro.z = o.pos.z + Math.cos(o.rumo) * CABO; carro.rumo = o.rumo; carro.y = o.pos.y; }
    N.carro.x = carro.x; N.carro.z = carro.z; N.carroNoAndar(Math.min(3, N.andarDe(carro.y)));
    const p = J.pg && outros.get(J.pg); if (p) por(p, carro.x, carro.y, carro.z, carro.rumo);
  }
  function passo(dt) {
    if (encerrado) return; const h = agoraS(), e = N.elevador;
    for (const o of pessoasS()) if (o.ligado) o.visto = D();
    if (!e.parado) { const y0 = e.y; N.passoElevador(dt); for (const p of [...robos.map((r) => r.pos), ...bonecos, ...pessoasS().filter((o) => !o.ligado).map((o) => o.pos), carro]) if (N.naCabine(p.x, p.z) && Math.abs(p.y - y0) < .4) p.y = e.y; for (const r of robos) if (N.naCabine(r.pos.x, r.pos.z)) r.andar = N.andarDe(r.pos.y); }
    for (const p of N.PASSAGENS) if (p.porta || p.elev) { const a = N.aberta(p) ? 1 : 0; if (p.abertura !== a) p.abertura += Math.sign(a - p.abertura) * Math.min(Math.abs(a - p.abertura), dt * 2.2); }
    for (const f of J.fo) if (!fogoDesde.has(f[0])) fogoDesde.set(f[0], h); for (const k of [...fogoDesde.keys()]) if (!emFogo(k)) { fogoDesde.delete(k); chamados.delete(k); }
    for (const c of CAIXAS) { const o = lugarCaixa(c.i); N.porSolta(c.i, o ? o.andar : -1, o?.x ?? 0, o?.z ?? 0); }
    moverCarro(); comandar(dt);
  }
  // ---------- o que cada um pode saber
  const redondos = (l) => l.map((v) => (typeof v === 'number' ? arred(v) : v));
  function visao(id) { // a partida sem os segredos: cada celular só recebe o que o jogador pode ver
    const fim = J.f === 'fim', eu_ = outros.get(id), imp = J.i.includes(id), morto = J.d.includes(id), andar = eu_ ? N.andarDe(eu_.pos.y) : 0;
    const base = { ...J, s: Math.max(0, Math.round((faseFim - agoraS()) * 10) / 10), pr: [R.progresso(J), R.progresso(J, true)], ni: J.i.length }; if (fim) return base;
    return { ...base, cl: J.cl[id] ? { [id]: J.cl[id] } : {}, df: J.df?.[0] === id ? J.df : null, es: J.es?.[0] === id ? J.es : null, rd: J.rd?.[0] === id ? J.rd : null, iv: imp || morto ? J.iv : '', nt: J.nt?.includes(id) ? [J.nt[0] === id ? id : '', J.nt[1] === id ? id : ''] : null, mt: [], ex: J.ex[id] ? { [id]: J.ex[id] } : {}, pr: [R.progresso(J, !J.o.rev), R.progresso(J, true)], i: imp ? J.i : J.o.rev ? J.i.filter((x) => J.y.includes(x)) : [], t: J.t[id] ? { [id]: J.t[id] } : {}, ab: J.ab.map(() => 0), ac: J.ac.map(() => 0),
      g: J.g.map((g) => [...g.slice(0, 6), 0, '']), h: R.naMesa(J) || N.espacoEm(eu_?.pos.x ?? 0, eu_?.pos.z ?? 0, andar, .3)?.id === 'lab' ? J.h : J.h.map(([, v]) => [-1, v]),
      c: morto || J.f !== 'jogo' ? J.c : J.c.filter((c) => { const p = pontoCorpo(c); return Math.abs((p.y ?? 0) - (eu_?.pos.y ?? 0)) < LADO - 2.6; }) };
  }
  const livres = new Set(), SALAS_FALADAS = [...N.ESPACOS.filter((e) => e.sala).map((e) => naSala(e.id)), 'no corredor'];
  function pacote(id, inteiro) { // só o que mudou desde o último envio para esta pessoa
    const o = outros.get(id); if (!o) return null; if (inteiro || !o.enviado) o.enviado = { g: {}, l: new Map(), v: -1 };
    const e = o.enviado, r = {}, morto = J.d.includes(id) || J.f !== 'jogo', andar = N.andarDe(o.pos.y);
    const l = [];
    for (const q of outros.values()) {
      if (q.id === id) continue; let a = e.l.get(q.id); const x = {}, novo = !a; if (novo) { e.l.set(q.id, a = {}); Object.assign(x, { t: 1, ...(q.bot ? { bot: true } : {}) }); }
      const some = !morto && (ehAlma(q.id) || (J.iv === q.id && !J.i.includes(id)) || Math.abs(q.pos.y - o.pos.y) > (N.andarDe(q.pos.y) === N.NO_DUTO ? 1 : LADO - 2.6)), v = some ? { oc: 1 } : { oc: 0, p: redondos([q.pos.x, q.pos.z, q.rumo, q.pos.y]), a: q.anim ?? ['Parado', 0, 1], w: q.armario | 0, d: q.dig | 0, f: q.luz | 0, off: q.bot || q.ligado ? 0 : 1 }, vis = quem(R.parece(J, q.id)); Object.assign(v, { an: vis.animal, c: vis.cor, n: vis.nome, rk: vis.rk ?? null }); // disfarçado vai com a cara do outro
      if (q.fala && (q.bot || q.fala.pr || livres.has(id)) && (!some || R.naMesa(J)) && (!q.fala.dono || J.d.includes(id))) v.m = { i: q.fala.i, x: q.fala.x }; if (q.pisca) v.z = q.pisca;
      for (const k in v) { const s = JSON.stringify(v[k]); if (a[k] !== s) { a[k] = s; x[k] = v[k]; } }
      if (Object.keys(x).length) l.push([q.id, x]);
    }
    if (l.length) r.l = l;
    const m = { o: N.PORTAS.map((p) => p.n), k: [carro.v, arred(carro.x), arred(carro.z), arred(carro.rumo), carro.q, arred(carro.y)], e: [N.elevador.n, N.elevador.de, N.elevador.para], r: robos.map((q) => [arred(q.pos.x), arred(q.pos.z), arred(Math.atan2(Math.sin(q.rumo), Math.cos(q.rumo))), arred(q.pos.y), q.anim, q.vezes, q.ritmo, q.tipo, q.alvo, q.etapa]) };
    for (const k in m) { const s = JSON.stringify(m[k]); if (e.g[k] !== s) { e.g[k] = s; r[k] = m[k]; } }
    const lab = N.espacoEm(o.pos.x, o.pos.z, andar, .3)?.id === 'lab', chave = `${J.v} ${morto || Math.round(o.pos.y)} ${lab} ${J.c.map((c) => (c[7] > 1 ? Math.round(pontoCorpo(c).y) : 0))}`;
    if (e.v !== chave) { e.v = chave; r.j = visao(id); }
    if (J.rd?.[0] === id) { const q = pontoRadar(J.rd[1]), s = JSON.stringify(q); if (q && e.radar !== s) { e.radar = s; r.ra = q; } } else e.radar = '';
    if (o.volta) { r.lu = o.volta; o.volta = null; }
    return Object.keys(r).length ? r : null;
  }
  return {
    get J() { return J; }, get encerrado() { return encerrado; }, N, R, outros, bonecos, robos, carro, nave, decidir, mudarPartida, visao, pacote, receber, passo,
    feitos: (id) => feitos.get(id) ?? {}, eliminou: (id) => deGente.get(id) | 0, acabarFase() { faseFim = 0; }, regras(o) { J = { ...J, o: { ...J.o, ...o } }; },
    pessoa(id, { nome, animal, cor, rk = null }) { const n = outros.size, l = lugar(n); outros.set(id, { id, nome, animal, cor, rk, pos: { x: l.x, y: 0, z: l.z }, rumo: l.rumo, armario: 0, anim: ['Parado', 0, 1], ligado: false, visto: D(), sorte: 0 }); },
    livre(id, v) { if (v) livres.add(id); else livres.delete(id); }, // texto livre: quem não tem não manda nem recebe
    boneco(n, { nome, animal, cor }) { const l = lugar(outros.size), b = { ...criarBoneco(`b${n}`, animal, cor, nome), x: l.x, z: l.z, rumo: l.rumo }; bonecos.push(b); atualizarOutro(b.id, { an: b.animal, c: b.cor, n: b.nome, p: [b.x, b.z, b.rumo, 0], a: [b.anim, 0, 1], m: { i: 0, x: '' } }); },
    comecar(rank, antes = {}) { const o = { ...J.o, and: mapa ? R.GRANDE : J.o.and && J.o.and !== R.GRANDE ? J.o.and : outros.size <= 8 ? 2 : 4 }; J = { ...J, o }; mudarPartida(R.comecar(J, [...outros.keys()], rank ? bonecos.map((b) => b.id) : [], pessoasS().map((o) => o.id), antes)); return J.f === 'papel'; },
    ligar(id, v) { const o = outros.get(id); if (!o) return; o.ligado = v; o.visto = D(); if (v) { ausentes.delete(id); o.pedidoN = 0; o.falaN = 0; o.enviado = null; o.volta = J.f === 'jogo' ? [arred(o.pos.x), arred(o.pos.z), arred(o.pos.y)] : null; if (N.andarDe(o.pos.y) !== N.NO_DUTO && J.f === 'jogo') { const y = N.yDo(N.andarDe(o.pos.y)), q = { x: o.pos.x, z: o.pos.z }; N.colidir(q, RAIO, N.andarDe(o.pos.y)); if (N.naCabine(o.pos.x, o.pos.z)) o.volta = [arred(o.pos.x), arred(o.pos.z), arred(o.pos.y)]; else { Object.assign(o.pos, { x: q.x, z: q.z, y }); o.volta = [arred(q.x), arred(q.z), arred(y)]; } } o.armario = 0; o.movEm = D() / 1000; } },
    abandonar(id) { if (J.j.includes(id) && !J.d.includes(id) && J.f !== 'fim') mudarPartida(R.sair(J, id)); },
    guardar() { const h = agoraS(); return { J, feitos_: [...feitos], gente_: [...deGente], fase: faseFim - h, sab: sabFim - h, carro: { ...carro }, portas: N.PORTAS.map((p) => p.n), el: [N.elevador.n, N.elevador.para], gente: [...outros.values()].map(({ id, bot, nome, animal, cor, rk, pos, rumo }) => ({ id, bot: !!bot, nome, animal, cor, rk, pos: { ...pos }, rumo })) }; },
    voltar(g) {
      for (const q of g.gente) { if (q.bot) { const b = { ...criarBoneco(q.id, q.animal, q.cor, q.nome), x: q.pos.x, y: N.yDo(N.andarDe(q.pos.y)), z: q.pos.z, andar: N.andarDe(q.pos.y), rumo: q.rumo }; bonecos.push(b); } outros.set(q.id, { ...q, armario: 0, anim: ['Parado', 0, 1], ligado: false, visto: D() }); if (!q.bot) delete outros.get(q.id).bot; }
      for (const [k, v] of g.feitos_ ?? []) feitos.set(k, v); for (const [k, v] of g.gente_ ?? []) deGente.set(k, v); J = { ...R.novo(), ...g.J, o: { ...R.OPCOES, cla: 0, ...g.J.o }, df: null, es: null, iv: '', rd: null, al: null, nt: null }; navePor = andaresDe(J); N.abrirAndares(navePor); const h = agoraS(); faseFim = h + Math.max(8, g.fase); sabFim = h + g.sab; facaEm = botaoEm = sabotarEm = h + 10; esperasFaca = new Map(J.i.map((x) => [x, h + 10])); esperasClasse = new Map(Object.keys(J.cl).map((x) => [x, h + 10])); Object.assign(carro, g.carro, { q: '' }); N.PORTAS.forEach((p, i) => { p.n = g.portas[i] ?? 0; }); N.viajar(g.el[0], g.el[1], g.el[1], true); robosNaBase(); if (J.f === 'votos') J = { ...J, v: J.v + 1, z: [] };
    },
  };
}
