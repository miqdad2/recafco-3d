// Native mesh builder and freestanding WebAssembly motion controller.
#ifdef __wasm__
extern "C" {
__attribute__((import_module("env"),import_name("sin"))) double sin(double);
__attribute__((import_module("env"),import_name("cos"))) double cos(double);
__attribute__((import_module("env"),import_name("atan2"))) double atan2(double,double);
}
#else
#include <cmath>
#include <cstdio>
#include <algorithm>
using std::sin; using std::cos; using std::atan2;
#endif
constexpr double pi=3.141592653589793;
#include "parking.hpp"
double wrap(double t,double limit){return t-limit*int(t/limit);}
double ease(double t){return t*t*(3-2*t);}
double slide(double t,double a,double b){return t<a?0:t>b?1:ease((t-a)/(b-a));}
// Two parallel loading aisles and a shared entrance. Distances are in model units.
// Curves meet the straight centerlines tangentially. Each trip starts at security.
struct Pose{double x,z,yaw,steer;};
constexpr double quarter=13*pi/2,turn=12*pi,trip=144;
double travel(double s,double t,double end,double ramp=3){
 if(t<=0)return 0;
 if(t>=end)return s;
 return s/(end-ramp)*(t<ramp?.5*t*t/ramp:t>end-ramp?end-ramp-.5*(end-t)*(end-t)/ramp:t-.5*ramp);
}
Pose ingress(double d,double bay){
 if(d<43.5)return {203.5,518-d,pi,0};
 d-=43.5;
 if(d<quarter){double a=d/13;return {216.5-13*cos(a),474.5-13*sin(a),pi-a,-.335};}
 d-=quarter;
 if(d<15.5+bay)return {216.5+d,461.5,pi/2,0};
 d-=15.5+bay;
 if(d<quarter){double a=d/13;return {232+bay+13*sin(a),448.5+13*cos(a),pi/2+a,.335};}
 return {245+bay,448.5-(d-quarter),pi,0};
}
Pose egress(double d,double bay){
 if(d<.35)return {245+bay,420.35-d,pi,0};
 d-=.35;
 if(d<turn){double a=d/12;return {257+bay-12*cos(a),420-12*sin(a),pi-a,-.368};}
 d-=turn;
 if(d<35)return {269+bay,420+d,0,0};
 d-=35;
 if(d<quarter){double a=d/13;return {256+bay+13*cos(a),455+13*sin(a),-a,-.335};}
 d-=quarter;
 if(d<57.5+bay)return {256+bay-d,468,-pi/2,0};
 d-=57.5+bay;
 if(d<quarter){double a=d/13;return {198.5-13*sin(a),481-13*cos(a),-pi/2+a,.335};}
 return {185.5,481+d-quarter,0,0};
}
// The route is measured at the fifth wheel, centred over the tractor's drive bogie.
constexpr double pinToAxles=11.5,loadOffset=8.70,deckTop=1.5055;
constexpr double road=78+9*pi+60;
double inbound(double bay){return 43.5+quarter*2+15.5+bay+28.15;}
double outbound(double bay){return .35+turn+35+2*quarter+57.5+bay+19;}
Pose route(double s,double bay){
 if(s<inbound(bay))return ingress(s,bay);
 s-=inbound(bay);
 if(s<outbound(bay))return egress(s,bay);
 s-=outbound(bay);
 if(s<78)return {185.5,500+s,0,0};
 if(s<78+9*pi){double a=(s-78)/9;return {194.5-9*cos(a),578+9*sin(a),a,.465};}
 return {203.5,578-(s-78-9*pi),pi,0};
}
// No lateral slip at the centre of the three trailer axles. Integrate in distance,
// not frame time, so timeline scrubbing, a stopped rig and replay are deterministic.
struct TrailerPose {double yaw,roll;};
struct Track {
 TrailerPose samples[6402];
 double scale;
 TrailerPose at(double s) const {
  double f=s*scale;int k=int(f);f-=k;
  auto a=samples[k],b=samples[k+1];
  return {a.yaw+f*(b.yaw-a.yaw),a.roll+f*(b.roll-a.roll)};
 }
 void build(double bay){
  double length=inbound(bay)+outbound(bay)+road;
  int count=int(length*10)+1;
  double ds=length/count;
  scale=count/length;
  double yaw=pi;
  // Warm up over a lap so the residual articulation matches at the off-site seam.
  for(int lap=0;lap<2;lap++){
   double roll=0;
   samples[0]={yaw,0};
   for(int k=0;k<count;k++){
    double theta=route((k+.5)*ds,bay).yaw;
    double mid=yaw+.5*ds*sin(theta-yaw)/pinToAxles;
    yaw+=ds*sin(theta-mid)/pinToAxles;
    roll+=ds*cos(theta-mid);
    samples[k+1]={yaw,roll};
   }
   samples[count+1]=samples[count];
  }
 }
};
static Track paths[2];
static float truckData[24];
extern "C" float* gate(double seconds,int id){
 const double t=wrap(seconds,trip),bay=id%2?68:0;
 const double in=inbound(bay),out=outbound(bay),length=in+out+road;
 auto& path=paths[id%2];
 if(!path.scale)path.build(bay);
 const double s=travel(in,t-6,24)+travel(out,t-65,40)+travel(78,t-111,14)+travel(road-78,t-127,17);
 const auto p=route(s,bay);
 const auto trailer=path.at(s);
 const int lap=int(seconds/trip);
 auto a=truckData;
 a[0]=p.x;a[1]=p.z;a[2]=p.yaw;a[3]=(s+lap*length)/.73;a[4]=p.steer;
 a[18]=trailer.yaw;a[19]=(trailer.roll+lap*path.at(length).roll)/.56;
 a[5]=t;a[6]=slide(t,4,6)-slide(t,13,15);a[7]=slide(t,109,111)-slide(t,118,120);
 a[8]=t>=126?0:t>=57?2:t>=40?1:0;
 a[9]=slide(t,59,63)-slide(t,125,126);
 // Rotate the spreader during the overhead transfer to match the parked deck.
 const int lift=t>=47?1:0;
 const double u=t-30-17*lift,transfer=slide(u,5,8)-slide(u,13,17);
 const double stock=2.49-.51*lift,deck=deckTop+.211+.135+.21+.54*lift;
 double y=7.75-(7.75-stock)*(slide(u,0,2)-slide(u,3,5))
              -(7.75-deck)*(slide(u,8,10)-slide(u,11,13));
 const double parked=path.at(in).yaw;
 a[10]=435+transfer*(420.35-loadOffset*cos(parked)-435);
 a[11]=(-13-loadOffset*sin(parked))*transfer;
 a[12]=y;a[20]=(parked-pi)*transfer;a[21]=loadOffset;a[22]=deckTop;
 a[13]=slide(u,2,3)-slide(u,10,11);a[14]=lift;
 a[15]=(u>=3&&u<10);a[16]=s;
 a[17]=t<6||(t>=30&&t<=65)||(t>=105&&t<111);
 return a;
}
// Filtered air movement in world XZ. Weather service inputs are km/h and
// meteorological degrees clockwise from north. Time is the simulation clock.
static float breeze[8];
extern "C" float* wind(double t,double kph,double from){
 double a=from*pi/180;
 double scale=1.00-1.00/(1+.038*(kph<0?0:kph));
 double waver=.155*sin(.71*t)+.086*sin(.32*t+.73);
 double envelope=.82+.22*sin(.73*t)+.14*sin(1.31*t+.4)+.068*sin(2.51*t);
 double dx=-sin(a+waver),dz=cos(a+waver);
 breeze[0]=dx*scale*envelope;
 breeze[1]=dz*scale*envelope;
 breeze[2]=scale*(.33*sin(2.4*t)+.11*sin(4.06*t));
 breeze[3]=scale*(.31*cos(1.86*t+.31)+.12*sin(3.77*t));
 breeze[4]=sin(t*1.27);
 breeze[5]=cos(t*1.27);
 breeze[6]=sin(t*4.18);
 breeze[7]=cos(t*4.18);
 return breeze;
}
static float data[128];
extern "C" float* update(double seconds,double plantOffset=0){
 for(int i=0;i<6;++i){
  constexpr int offsets[]={9,27,14,23,5,31};double t=wrap(seconds+offsets[i],44.);
  double u=slide(t,3,19)-slide(t,25,41);
  double v=slide(t,0,6)-slide(t,16,22)+slide(t,22,28)-slide(t,38,44);
  double direction=i%2?-1:1;
  float* a=data+4*i;
  a[0]=(i%3==0?329:i%3==1?380:431)+direction*(u-.5)*25;
  a[1]=direction*(u-.5)*29;
  a[2]=9.3+4.6*v;
  a[3]=.062*sin(t*pi/2)*sin(t*pi/11);
 }
 data[48]=171+12*cos(seconds*.14);
 // Fabrication lines, independent periods. Full table length 9.6 units.
 data[49]=4.51*sin(seconds*.69);
 data[50]=1.42*sin(seconds*2.7);
 double t=wrap(seconds+4,17);
 data[51]=slide(t,0,11); // pour
 data[52]=data[51]-slide(t,12,16);
 data[53]=t<11?1:0;
 data[54]=4.42*sin(seconds*.57+.37);
 data[55]=wrap(seconds*1.65,pi*2);
 data[56]=4.3*sin(seconds*.48);
 data[57]=1.6*sin(seconds*3.86);
 data[58]=4.41*sin(seconds*.67+.8);
 data[59]=wrap(seconds*8,pi*2);
 for(int i=0;i<2;i++){
  double v=wrap(seconds+5+3*i,25);
  data[60+2*i]=slide(v,1,6)-slide(v,10,14)+slide(v,14,17)-slide(v,20,25);
  data[61+2*i]=slide(v,6,10)-slide(v,17,20);
 }
 // Hollowcore production stations. Position along rails, cross-cut, two bridge cycles.
 double feed=wrap(seconds+6,20);
 data[64]=8*(slide(feed,0,15)-slide(feed,15.4,19.9));
 data[65]=data[64]/.257;
 data[66]=feed<15?1:0;
 data[81]=8*slide(feed,0,15);
 double saw=wrap(seconds+3.5,12);
 data[67]=-1.54+3.08*(slide(saw,1.3,8.2)-slide(saw,9.35,12));
 data[68]=slide(saw,0,1.25)-slide(saw,8.25,9.3);
 data[69]=wrap(seconds*14,2*pi);
 data[70]=saw>1.25&&saw<8.25?1:0;
 data[71]=slide(saw,1.3,8.2);
 for(int k=0;k<2;k++){
  double c=wrap(seconds+4.5+k*9,28);
  float* p=data+72+k*4;
  p[0]=slide(c,1,6)-slide(c,10,13)+slide(c,15,18)-slide(c,22,27);
  p[1]=slide(c,6,10)-slide(c,18,22);
  p[2]=slide(c,6,10)-slide(c,18,22);
  p[3]=slide(c,0,1)-slide(c,27,28);
 }
 data[80]=.68*(slide(wrap(seconds,7),0,4)-slide(wrap(seconds,7),5,7));
 double production=seconds+plantOffset;
 // Time-compressed concrete batches, stagger the two mixer lines by half a cycle.
 for(int i=0;i<2;i++){
  float* line=data+82+i*13;
  double u=wrap(production+15.4+i*10,20);
  line[0]=u;
  line[1]=slide(u,0,.6)-slide(u,3,3.6);  // aggregate gates
  line[2]=slide(u,1,1.5)-slide(u,7,7.5);  // cement valve
  line[3]=slide(u,5,5.45)-slide(u,8,8.5); // weighed charge
  line[4]=slide(u,5.5,6)-slide(u,8.5,9);  // water
  line[5]=slide(u,5,9)-slide(u,14,16.8);  // mixer level
  line[6]=slide(u,13.6,14)-slide(u,16.6,17.05); // discharge doors
  line[7]=slide(u,14,16.95)-slide(u,18.45,18.94); // filled skip
  line[8]=slide(u,17.1,18.4)-slide(u,19,20); // skip travel
  line[9]=wrap(production*1.94+i*pi,2*pi);
  line[10]=wrap(production*5.4+i,2*pi);
  line[11]=slide(u,3.2,5.65)-slide(u,5.65,9.1); // weigh hopper
  line[12]=slide(u,1.5,5.3)-slide(u,5.3,8.3); // powder
 }
 // Workshop demonstrations. Independent equipment cycles.
 double h=wrap(seconds+3.3,22.);
 data[108]=slide(h,.5,5)-slide(h,9,11)+slide(h,12,15)-slide(h,19,21.5);
 data[109]=slide(h,5,9)-slide(h,15,19);
 double turn=wrap(seconds+2,11);
 data[110]=wrap(seconds*9,2*pi);
 data[111]=slide(turn,0,8)-slide(turn,8.7,10.8);
 data[112]=slide(turn,8,8.7)-slide(turn,10.8,11);
 double weld=wrap(seconds+1.75,8);
 data[113]=slide(weld,0,5.5)-slide(weld,6,8);
 data[114]=weld<5.5;
 data[115]=slide(weld,5.5,6)-slide(weld,7.5,8);
 data[116]=wrap(seconds*3.8+.79*sin(seconds*1.48),pi*2);
 data[117]=sin(seconds*1.48);
 return data;
}
#ifndef __wasm__
int main(){
 if(int error=checkParking())return error;
 // Annular end faces meet a square outer profile, with recessed dark ducts.
 FILE* f=fopen("hollowcore.csv","w");
 constexpr int N=16;
 double q=.21;
 for(int j=0;j<6;j++){
  double x=(j-2.5)*2*q;
  for(int k=0;k<N;k++){
   double a=k*2*pi/N;
   double y=sin(a),z=cos(a),r=q/std::max(std::abs(y),std::abs(z));
   fprintf(f,"%.6f,%.6f,%.6f,%.6f\n",x+z*r,y*r,x+z*.169,y*.169);
  }
 }
 fclose(f);
 for(int k=0;k<18000;k++){
  for(int j=0;j<4;j++){
   auto g=gate(k/30.,j);
   for(int m=0;m<23;m++)if(!std::isfinite(g[m]))return 20;
   if(g[1]>502&&g[1]<516){
    if(g[g[0]>194?6:7]<.999)return 21;
    if(g[8]!=(g[0]>194?0:2))return 22;
   }
   if(g[15]&&(!g[17]||g[13]<.999))return 23;
   if(g[5]>=30&&g[5]<65&&(std::abs(g[0]-245-68*(j%2))>.01||std::abs(g[1]-420.35)>.01))return 24;
   if(std::abs(g[20])>.001&&g[12]<7&&std::abs(g[20]-(g[18]-pi))>.001)return 25;
   if(cos(g[18]-g[2])<.03)return 30;
   if(g[5]>=40&&g[5]<=41){
    if(std::abs(g[0]-loadOffset*sin(g[18])-258-68*(j%2)-g[11])>.001)return 31;
    if(std::abs(g[1]-loadOffset*cos(g[18])-g[10])>.001)return 32;
   }
   for(double d=0;d<15.6;d+=.25){
    double x=g[0]-d*sin(g[18]),z=g[1]-d*cos(g[18]);
    if(std::abs(z-509)<1.2&&g[x>194?6:7]<.999)return 33;
   }
   // Every selectable truck uses the same clock, with only one run active.
   if(g[6]>0&&g[7]>0)return 26;
   if(g[5]<30&&g[8]!=0)return 27;
   if(g[5]>=65&&g[5]<=122&&g[8]!=2)return 28;
   if(std::abs(g[5]-wrap(k/30.,trip))>.001)return 29;
  }
  for(double speed:{0.,14.,90.}){
   auto w=wind(k/30.,speed,326.);
   for(int i=0;i<8;i++)if(!std::isfinite(w[i])||std::abs(w[i])>1.4)return 34;
   if(speed==0&&(w[0]||w[1]||w[2]||w[3]))return 35;
  }
  auto p=update(k/30.);
  for(int i=0;i<118;i++)if(!std::isfinite(p[i]))return 1;
  for(int n:{82,95}){
   for(int j=1;j<=12;j++)if(j!=9&&j!=10&&(p[n+j]<0||p[n+j]>1))return 7;
   if(p[n+6]>0&&p[n+8]>0)return 8;
   if(p[n+3]>0&&p[n+6]>0)return 9;
  }
  if(p[109]>0&&p[109]<1&&p[108]<.999)return 10;
  for(int n:{108,109,111,112,113,114,115})if(p[n]<0||p[n]>1)return 11;
  if(p[114]&&p[115])return 12;
  if(p[64]<0||p[64]>8||std::abs(p[67])>1.541||p[68]<0||p[68]>1)return 5;
  for(int j:{72,76})if(p[j+1]>0&&p[j+1]<1&&p[j]<.999)return 6;
  for(int i=0;i<6;i++){
   if(i%3!=0&&p[i*4]-p[i*4-4]<25)return 2;
   if(p[i*4+2]<9.2||p[i*4+2]>14)return 3;
  }
 }
 puts("Motion checks passed over 600 simulated seconds.");
}
#endif
