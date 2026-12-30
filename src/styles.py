from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
from openpyxl.utils import get_column_letter as L
INK='101418';BLUE='1D4ED8';ORG='D9480F';GREY='5B6470'
def F(**k): return Font(name='Arial',size=k.pop('size',10),**k)
fill=lambda c:PatternFill('solid',fgColor=c)
line=Border(bottom=Side(style='thin',color='D5D9DE'))
def title(ws,t,s,w=None):
    ws.sheet_view.showGridLines=False
    ws['A1']=t;ws['A1'].font=F(size=16,bold=True,color=INK);ws['A2']=s;ws['A2'].font=F(color=GREY)
    ws.row_dimensions[1].height=26
    for i,x in enumerate(w or [],1): ws.column_dimensions[L(i)].width=x
def head(ws,r,vals,c0=1):
    for i,v in enumerate(vals):
        c=ws.cell(r,c0+i,v);c.font=F(bold=True,color='FFFFFF');c.fill=fill(INK)
        c.alignment=Alignment(wrap_text=True,vertical='center',horizontal='left' if i==0 else 'center')
def sec(ws,r,t,c=1):
    x=ws.cell(r,c,t);x.font=F(size=12,bold=True,color=INK)
def put(ws,r,c,v,fmt=None,kind='f',bold=False,al=None):
    x=ws.cell(r,c,v);x.font=F(bold=bold,color={'f':INK,'in':'0000FF','x':'008000','note':GREY}[kind])
    if fmt:x.number_format=fmt
    x.border=line
    if al:x.alignment=Alignment(horizontal=al,wrap_text=True,vertical='center')
    return x
def yellow(c): c.fill=fill('FFFF00');c.font=F(color='0000FF');return c
def notes(ws,rows,w=100):
    for r,(k,v) in enumerate(rows,4):
        a=ws.cell(r,1,k);a.font=F(bold=True);a.alignment=Alignment(vertical='top',wrap_text=True)
        b=ws.cell(r,2,v);b.font=F();b.alignment=Alignment(wrap_text=True,vertical='top')
        ws.row_dimensions[r].height=max(15,13.5*(len(str(v))//(w-8)+1+str(v).count('\n')))
    ws.column_dimensions['A'].width=26;ws.column_dimensions['B'].width=w
def fixchart(c,x=None,y=None,leg=False):
    c.roundedCorners=False;c.x_axis.delete=False;c.y_axis.delete=False
    if c.title is not None:c.title.overlay=False
    if x:c.x_axis.title=x;c.x_axis.title.overlay=False
    if y:c.y_axis.title=y;c.y_axis.title.overlay=False
    if leg:c.legend.position='b';c.legend.overlay=False
    else:c.legend=None
    from openpyxl.chart.shapes import GraphicalProperties
    c.y_axis.majorGridlines.spPr=GraphicalProperties(ln=__import__('openpyxl').drawing.line.LineProperties(solidFill='E3E6EA'))
