// Frontage parking, in model units. Each bay is four units wide. Adjacent
// modules of three share a cantilever shade. Gaps line up across the aisle.
constexpr int gateStalls=42,hqStalls=10,stalls=gateStalls+hqStalls;
extern "C" int parkingCount(){return stalls;}
constexpr double carHalfLength[]={2.95,2.83,2.65,3.10,2.64,3.08};
constexpr double carHalfWidth[]={1.50,1.39,1.41,1.52,1.40,1.48};
constexpr double carHeight[]={2.42,1.86,2.11,2.32,1.72,2.75};
static float parkingData[stalls][12];
static unsigned sample(unsigned i){
 i^=i>>16;i*=0x7feb352du;i^=i>>15;i*=0x846ca68bu;return i^(i>>16);
}
extern "C" float* parkingPlan(){
 constexpr int types[]={0,1,2,0,3,1,2,5,4,0,1,2,3,0};
 constexpr int colors[]={0,0,0,0,0,1,1,2,2,3,4,4,5,6,7,8};
 for(int id=0;id<stalls;id++){
  // Two banks flank security. The rear west row is shorter so the
  // adjacent slab lanes can reach the public-road tree belt.
  const int slot=id<24?id+12:id<30?id-24+78:id-30+84;
  int row=slot/60,bank=slot%60>=24,index=slot%60-24*bank;
  int module=index/3;
  double start=(bank?215:74)+4*(module/4);
  double x=start+2+4*index,z=row?495.9:480.8;
  bool shade=bank ? (row?module==1||module==2:module<2) : row&&module==6;
  unsigned r=sample(2931+id);
  int kind=types[r%14],color=colors[(r>>8)%16];
  bool occupied=(r>>16)%100<81;
  bool forward=(r>>27)%100<23;
  // Preserve a mix of silhouettes around the visitor entrance.
  if(bank&&index<12){
   constexpr int entry[2][12]={{1,0,3,0,1,2,-1,4,0,2,3,-1},{2,1,-1,0,3,1,5,-1,0,1,4,2}};
   constexpr int finishes[2][12]={{2,0,4,0,5,2,0,6,3,8,0,0},{0,5,0,4,0,2,0,0,1,3,7,2}};
   kind=entry[row][index];color=finishes[row][index];occupied=kind>=0;
   forward=index!=2&&index!=9;
  }
  // Two open banks beside the path to the headquarters doors at X=182.
  if(id>=gateStalls){
   constexpr int cars[hqStalls]={3,-1,0,1,2,1,0,-1,4,2};
   constexpr int paint[hqStalls]={0,0,1,5,2,0,4,0,6,1};
   const int j=id-gateStalls;
   x=161+4*j+(j>=5?6:0);z=442.25;row=0;shade=false;
   kind=cars[j];color=paint[j];occupied=kind>=0;
   forward=j!=0&&j!=4&&j!=9;
  }
  if(kind==5)color=0;
  if(!occupied)kind=-1;
  auto p=parkingData[id];
  p[0]=x;p[1]=z;p[2]=row;p[3]=kind;p[4]=color;p[5]=shade;
  p[6]=x+(.001*(int((r>>4)%181)-90));
  p[7]=z+(.001*(int((r>>15)%151)-75));
  p[8]=(row==forward?pi:0)+.0005*(int((r>>20)%79)-39);
  p[9]=kind<0?0:carHalfLength[kind];p[10]=kind<0?0:carHalfWidth[kind];
  p[11]=kind<0?0:carHeight[kind];
 }
 return parkingData[0];
}
#ifndef __wasm__
int checkParking(){
 parkingPlan();int used=0,covered=0,counts[6]={};
 int hqUsed=0;
 for(int id=0;id<stalls;id++){
  const auto& p=parkingData[id];
  if(id>=gateStalls && (p[5]||std::abs(p[0]-182)<5||p[1]!=442.25))return 44;
  if(id<gateStalls&&p[0]>172&&p[0]<217)return 40;
  if(p[5])covered++;
  if(p[3]<0)continue;
  used++;counts[int(p[3])]++;
  double c=std::abs(cos(p[8])),s=std::abs(sin(p[8]));
  double width=p[10]*c+p[9]*s+std::abs(p[6]-p[0]);
  double depth=p[9]*c+p[10]*s+std::abs(p[7]-p[1]);
  if(width>=1.79||depth>=3.3||p[11]>=3.46)return 41;
  if(id>=gateStalls){
   if(p[1]-depth<438.5||p[1]+depth>446||std::abs(p[0]-182)-width<3)return 45;
   hqUsed++;continue;
  }
  if(p[2]==0?p[1]+depth>484.28:p[1]-depth<492.42)return 42;
 }
 if(hqUsed!=8||covered!=15)return 46;
 printf("Headquarters: %d uncovered bays, %d vehicles, clear walkway.\n",hqStalls,hqUsed);
 for(auto n:counts)if(n==0)return 43;
 printf("Parking checked: %d bays, %d shaded, %d vehicles. Types",stalls,covered,used);
 for(auto n:counts)printf(" %d",n);
 puts("");
 return 0;
}
#endif
