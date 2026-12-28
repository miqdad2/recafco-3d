# Batching station at the back corner of the casting hall.
# Coordinates are relative to the midpoint between the two mixing lines.
def build_house():
    frost='ececea'; zin='a5abad'; grey='686f70'; brick='a7382c'
    # Single ribbed weather canopy and secondary beams over the two lines
    for x in (-13.9,-8.8,0,8.9):
        for z in (-3.45,3.46):
            box(x,6.98,z,.24,13.65,.29,zin)
            box(x,.32,z,.9,.48,.86,'b6b5ad')
            for h in (4.8,8.9,13.39):
                box(x,h,z,.37,.25,.43,grey)
            beam((x,11.89,z),(x,13.29,z*.63),.15,zin)
        box(x,13.38,0,.19,.33,8.27,grey)
    for z in (-3.55,0,3.55):
        box(-2.49,13.59,z,23.8,.21,.21,zin)
    box(-2.49,13.8,0,24.07,.19,8.61,frost)
    for k in range(91):
        box(-14.4+k*.265,13.92,0,.058,.075,8.6,'d2d4d0')
    # Galvanized access around the operator booth
    box(-11.73,8.34,0,5.89,.3,7.92,grey)
    for z in (-3.89,3.89):
        rail((-14.61,8.49,z),(-8.83,8.49,z),1.03,zin)
        beam((-13.86,5.2,z*.88),(-9,8.27,z*.88),.128,zin)
        beam((-13.86,8.27,z*.88),(-9,5.2,z*.88),.128,zin)
    rail((-14.62,8.49,-3.9),(-14.62,8.49,3.9),1.04,zin)
    box(-11.55,10.02,0,4.26,3.13,5.55,'c2c4c1')
    for i in range(30):
        box(-13.704,10.02,-2.65+.18*i,.062,3.13,.04,zin)
    for sign in [-1,1]:
        box(-11.55,10.34,sign*2.79,3.76,1.52,.08,grey)
        for i in (-1,0,1):
            box(-11.55+i*1.21,10.34,sign*2.84,1.127,1.38,.038,'455960')
        for h in (8.62,11.56):
            box(-11.55,h,sign*2.81,4.4,.13,.125,frost)
    box(-13.75,10.35,0,.11,1.61,4.68,frost)
    for i in range(4):
        box(-13.82,10.35,-1.74+i*1.16,.058,1.47,1.082,'425766')
    box(-11.58,11.72,0,4.71,.19,5.99,frost)
    for i in range(23):box(-13.83+i*.206,11.84,0,.052,.08,5.99,zin)
    # Switchback stair to the control floor
    for k in range(3):
        x=-12.95+1.31*k
        start=2.46*(-1)**k
        h=.19+k*2.77
        for j in range(16):
            box(x,h+(j+1)*2.77/16,start*(1-(j+.5)/8),1.18,.084,.326,zin)
        for s in (-1,1):
            a=x+s*.557
            beam((a,h,start),(a,h+2.77,-start),.143,grey)
            beam((a,h+1,start),(a,h+3.77,-start),.065,zin)
            for i in range(5):box(a,h+.53+i*.6925,start*(1-i/2),.051,1.06,.051,zin)
        box(x+.61,h+2.72,-start*1.19,2.49,.136,1.13,grey)
    # Red overhead transfer frame with white crossmembers and steel trestles
    for x in (-32,-22.8,-14.1):
        for s in (-1,1):
            box(x,4.09,s*1.5,.24,7.92,.25,zin)
            box(x,.43,s*1.5,.94,.67,.93,'b7b6b1')
            beam((x,5.27,s*1.5),(x,6.83,s*.56),.17,grey)
        box(x,6.84,0,.29,.28,3.54,zin)
        box(x,8.04,0,.26,.24,3.54,zin)
    for s in (-1,1):
        box(-20.5,7.32,s*1.14,23,.28,.16,brick)
        for y in [7,7.54]:box(-20.5,y,s*1.14,23,.11,.25,brick)
    for k in range(16):box(-31.65+1.45*k,7.97,0,.126,.131,2.54,frost)
    # Small covered receiving pit, complete with grating and low retaining wall
    for s in (-1,1):
        box(-32,.66,2.3*s,5.61,1.3,.27,'c1bbb0')
        box(-32+s*2.69,.65,0,.27,1.28,4.59,'b6b4ae')
    box(-32,.38,0,5.17,.28,4.33,'484544')
    for k in range(17):box(-34.4+.3*k,.57,0,.08,.07,4.32,grey)
    for s in (-1,1):box(-32,3.68,s*.97,.22,6.22,.2,grey)
    box(-32,3.68,0,1.42,6.05,1.66,'8a8982')
    for j in range(7):box(-32,1.1+j*.84,0,1.48,.055,1.76,zin)
    finish('BatchHouse',(223,0,150))
build_house()
